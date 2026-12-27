import type { CatalogItem } from "./catalog";

export const PHASE12_COMPONENTS: readonly CatalogItem[] = [
  {
    name: "resizable",
    title: "Resizable Panels",
    kind: "component",
    isNew: true,
    exportsList: ["ResizablePanelGroup", "ResizablePanel", "ResizableHandle"],
    summary: {
      en: "Draggable split panels with a stepped 3×2 pixel grip handle, pointer capture, min/max clamping, and full keyboard resizing.",
      vi: "Khung chia panel kéo thả với tay nắm pixel 3×2, pointer capture, giới hạn min/max và hỗ trợ phím mũi tên/Home/End.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent", "--nb-muted"],
    props: [
      {
        name: "direction",
        type: '"horizontal" | "vertical"',
        defaultValue: '"horizontal"',
        description: {
          en: "Split axis orientation on <ResizablePanelGroup>.",
          vi: "Hướng chia panel ngang hoặc dọc trên <ResizablePanelGroup>.",
        },
      },
      {
        name: "defaultLayout",
        type: "number[]",
        defaultValue: "undefined",
        description: {
          en: "Initial percentage allocation for each panel (e.g. [40, 60]).",
          vi: "Tỷ lệ phần trăm khởi tạo cho từng panel (ví dụ [40, 60]).",
        },
      },
      {
        name: "onLayoutChange",
        type: "(sizes: number[]) => void",
        defaultValue: "undefined",
        description: {
          en: "Callback fired whenever panel sizes update.",
          vi: "Callback được gọi mỗi khi kích thước các panel thay đổi.",
        },
      },
      {
        name: "minSize / maxSize",
        type: "number",
        defaultValue: "15 / 85",
        description: {
          en: "Bounds in percent on <ResizablePanel>.",
          vi: "Giới hạn phần trăm tối thiểu và tối đa trên <ResizablePanel>.",
        },
      },
      {
        name: "withHandle",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Shows crisp 3×2 pixel grip dots on <ResizableHandle>.",
          vi: "Hiện cụm chấm pixel 3×2 trên thanh kéo <ResizableHandle>.",
        },
      },
    ],
  },
  {
    name: "carousel",
    title: "Carousel",
    kind: "component",
    isNew: true,
    exportsList: [
      "Carousel",
      "CarouselContent",
      "CarouselItem",
      "CarouselPrevious",
      "CarouselNext",
      "CarouselDots",
    ],
    summary: {
      en: "Swipeable pixel slide carousel with stepped rectangular dots, arrow controls, loop wrap-around, and keyboard navigation.",
      vi: "Carousel trượt vuốt cảm ứng pixel với chấm phân trang vuông/kéo dài, nút điều hướng, lặp vòng và phím tắt bàn phím.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent", "--nb-accent-fg"],
    props: [
      {
        name: "index / defaultIndex",
        type: "number",
        defaultValue: "undefined / 0",
        description: {
          en: "Controlled or initial zero-based slide index.",
          vi: "Chỉ số slide hiện tại (controlled hoặc mặc định từ 0).",
        },
      },
      {
        name: "onIndexChange",
        type: "(index: number) => void",
        defaultValue: "undefined",
        description: {
          en: "Fired when the active slide changes.",
          vi: "Callback kích hoạt khi chuyển sang slide khác.",
        },
      },
      {
        name: "loop",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Wraps around seamlessly from last slide to first.",
          vi: "Tự động quay vòng từ slide cuối về đầu.",
        },
      },
      {
        name: "viewportClassName",
        type: "string",
        defaultValue: "undefined",
        description: {
          en: "Extra classes applied to the outer overflow-hidden viewport of <CarouselContent>.",
          vi: "Class bổ sung cho vùng viewport ngoài của <CarouselContent>.",
        },
      },
    ],
  },
  {
    name: "drawer",
    title: "Drawer",
    kind: "component",
    isNew: true,
    exportsList: [
      "Drawer",
      "DrawerTrigger",
      "DrawerPortal",
      "DrawerBackdrop",
      "DrawerPopup",
      "DrawerHandle",
      "DrawerHeader",
      "DrawerTitle",
      "DrawerDescription",
      "DrawerBody",
      "DrawerFooter",
      "DrawerClose",
    ],
    summary: {
      en: "Mobile-friendly bottom pull-up drawer with a 5-block pixel grab handle, swipe-to-dismiss gesture, Escape handling, and SSR-safe portal.",
      vi: "Ngăn kéo đáy thân thiện mobile với tay nắm 5 khối pixel, vuốt xuống để đóng, phím Escape và portal an toàn SSR.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-fg", "--nb-muted"],
    props: [
      {
        name: "open / defaultOpen",
        type: "boolean",
        defaultValue: "undefined / false",
        description: {
          en: "Controlled or uncontrolled open state on <Drawer>.",
          vi: "Trạng thái mở/đóng controlled hoặc mặc định trên <Drawer>.",
        },
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        defaultValue: "undefined",
        description: {
          en: "Fired when the drawer opens or closes.",
          vi: "Callback khi drawer mở hoặc đóng.",
        },
      },
      {
        name: "dismissThreshold",
        type: "number",
        defaultValue: "72",
        description: {
          en: "Downward drag distance in px on <DrawerHandle> needed to dismiss.",
          vi: "Khoảng cách vuốt xuống (px) trên <DrawerHandle> để đóng drawer.",
        },
      },
      {
        name: "showClose / closeLabel",
        type: "boolean / string",
        defaultValue: 'true / "Close"',
        description: {
          en: "Controls built-in close button visibility and aria-label on <DrawerHeader>.",
          vi: "Hiện/ẩn và đặt aria-label cho nút đóng trong <DrawerHeader>.",
        },
      },
    ],
  },
  {
    name: "hover-card",
    title: "Hover Card",
    kind: "component",
    isNew: true,
    exportsList: ["HoverCard", "HoverCardTrigger", "HoverCardContent"],
    summary: {
      en: "Floating pixel preview card opened on hover or keyboard focus with open/close delays, automatic flip, and mobile viewport clamping.",
      vi: "Thẻ xem trước nổi pixel mở khi rê chuột hoặc focus bàn phím, có độ trễ open/close, tự lật hướng và kẹp biên viewport trên mobile.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider"],
    tokens: ["--nb-surface", "--nb-fg", "--nb-muted", "--nb-border", "--nb-shadow-color"],
    props: [
      {
        name: "open / defaultOpen",
        type: "boolean",
        defaultValue: "undefined / false",
        description: {
          en: "Controlled or initial visibility state.",
          vi: "Trạng thái hiển thị controlled hoặc ban đầu.",
        },
      },
      {
        name: "openDelay / closeDelay",
        type: "number",
        defaultValue: "180 / 140",
        description: {
          en: "Hover entrance and exit delay in milliseconds.",
          vi: "Độ trễ mở và đóng theo mili-giây.",
        },
      },
      {
        name: "side",
        type: '"top" | "bottom"',
        defaultValue: '"bottom"',
        description: {
          en: "Preferred placement edge on <HoverCardContent>.",
          vi: "Hướng hiển thị ưu tiên của <HoverCardContent>.",
        },
      },
      {
        name: "align / sideOffset",
        type: '"start" | "center" | "end" / number',
        defaultValue: '"center" / 8',
        description: {
          en: "Horizontal alignment and gap in px relative to trigger.",
          vi: "Căn ngang và khoảng cách (px) so với trigger.",
        },
      },
    ],
  },
  {
    name: "scroll-area",
    title: "Scroll Area",
    kind: "component",
    isNew: true,
    exportsList: ["ScrollArea"],
    summary: {
      en: "Custom pixel scrollbar container hiding native scrollbars and syncing a draggable segmented thumb rail via ResizeObserver.",
      vi: "Vùng cuộn thanh pixel tùy chỉnh ẩn scrollbar mặc định, đồng bộ thanh kéo phân đoạn qua ResizeObserver và click nhảy vị trí.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent"],
    props: [
      {
        name: "orientation",
        type: '"vertical" | "horizontal" | "both"',
        defaultValue: '"vertical"',
        description: {
          en: "Allowed scroll directions.",
          vi: "Trục cuộn được phép hoạt động.",
        },
      },
      {
        name: "maxHeight",
        type: "number | string",
        defaultValue: "undefined",
        description: {
          en: "Optional max-height constraint on the scrollable viewport.",
          vi: "Giới hạn chiều cao tối đa của vùng cuộn.",
        },
      },
      {
        name: "showTrack",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Shows or hides the custom segmented pixel scrollbar rail.",
          vi: "Hiện hoặc ẩn thanh ray scrollbar pixel tùy chỉnh.",
        },
      },
      {
        name: "viewportClassName",
        type: "string",
        defaultValue: "undefined",
        description: {
          en: "Extra utility classes for the inner scrolling viewport.",
          vi: "Class Tailwind bổ sung cho viewport cuộn bên trong.",
        },
      },
    ],
  },
  {
    name: "collapsible",
    title: "Collapsible",
    kind: "component",
    isNew: true,
    exportsList: ["Collapsible", "CollapsibleTrigger", "CollapsibleContent"],
    summary: {
      en: "Expandable pixel disclosure region with ARIA attributes, disabled state, forceMount support, and 8-bit click SFX.",
      vi: "Vùng đóng/mở nội dung pixel chuẩn ARIA, hỗ trợ controlled/uncontrolled, disabled, forceMount và âm thanh click 8-bit.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent"],
    props: [
      {
        name: "open / defaultOpen",
        type: "boolean",
        defaultValue: "undefined / false",
        description: {
          en: "Controlled or initial expanded state.",
          vi: "Trạng thái mở controlled hoặc mặc định.",
        },
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        defaultValue: "undefined",
        description: {
          en: "Callback fired when toggling open/closed.",
          vi: "Callback khi đóng hoặc mở nội dung.",
        },
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Prevents interaction on the trigger.",
          vi: "Khóa thao tác bấm trên trigger.",
        },
      },
      {
        name: "forceMount",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Keeps <CollapsibleContent> mounted in the DOM when collapsed.",
          vi: "Giữ <CollapsibleContent> trong DOM ngay cả khi đang đóng.",
        },
      },
    ],
  },
  {
    name: "input-group",
    title: "Input Group",
    kind: "component",
    isNew: true,
    exportsList: [
      "InputGroup",
      "InputGroupAddon",
      "InputGroupInput",
      "InputGroupButton",
      "InputGroupText",
    ],
    summary: {
      en: "Unified single-frame pixel input group combining prefix/suffix addons, inline text, and action buttons with shared focus-within ring.",
      vi: "Nhóm ô nhập một khung pixel thống nhất kết hợp addon đầu/cuối, text cố định và nút thao tác chung viền focus-within.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent", "--nb-danger"],
    props: [
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"md"',
        description: {
          en: "Shared height and typography scale across the group.",
          vi: "Thang chiều cao và cỡ chữ dùng chung cho cả nhóm.",
        },
      },
      {
        name: "invalid",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Highlights the unified frame with --nb-danger.",
          vi: "Tô viền toàn khung bằng màu lỗi --nb-danger.",
        },
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Propagates disabled state to nested inputs and buttons.",
          vi: "Lan truyền trạng thái disabled xuống input và button con.",
        },
      },
      {
        name: "align (Addon)",
        type: '"start" | "end"',
        defaultValue: '"start"',
        description: {
          en: "Edge placement with matching pixel divider on <InputGroupAddon>.",
          vi: "Đặt addon ở cạnh đầu hoặc cuối kèm đường kẻ pixel.",
        },
      },
      {
        name: "variant (Button)",
        type: '"ghost" | "accent" | "surface"',
        defaultValue: '"ghost"',
        description: {
          en: "Visual fill preset on <InputGroupButton>.",
          vi: "Kiểu nền hiển thị của <InputGroupButton>.",
        },
      },
    ],
  },
  {
    name: "layout-primitives",
    title: "Layout Primitives",
    kind: "component",
    isNew: true,
    exportsList: ["AspectRatio", "Divider", "PixelMarker"],
    summary: {
      en: "Essential pixel layout helpers: AspectRatio container, horizontal/vertical Divider with pixel style & label, and semantic PixelMarker.",
      vi: "Bộ primitive bố cục thiết yếu: khung AspectRatio, đường phân cách Divider (kẻ pixel + nhãn) và đánh dấu văn bản PixelMarker.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: ["--nb-accent", "--nb-success", "--nb-warning", "--nb-danger", "--nb-border", "--nb-muted"],
    props: [
      {
        name: "ratio (AspectRatio)",
        type: "number",
        defaultValue: "16 / 9",
        description: {
          en: "Width-to-height ratio enforced on <AspectRatio>.",
          vi: "Tỷ lệ rộng/cao áp dụng trên <AspectRatio>.",
        },
      },
      {
        name: "orientation (Divider)",
        type: '"horizontal" | "vertical"',
        defaultValue: '"horizontal"',
        description: {
          en: "Axis orientation of the divider line.",
          vi: "Chiều ngang hoặc dọc của đường phân cách.",
        },
      },
      {
        name: "variant (Divider)",
        type: '"solid" | "dashed" | "dotted" | "pixel"',
        defaultValue: '"solid"',
        description: {
          en: "Line pattern rendered for the separator.",
          vi: "Kiểu nét vẽ của đường phân cách.",
        },
      },
      {
        name: "tone (PixelMarker)",
        type: '"accent" | "success" | "warning" | "danger" | "info"',
        defaultValue: '"accent"',
        description: {
          en: "Semantic token color applied to the highlighted text.",
          vi: "Tông màu ngữ nghĩa của nhãn đánh dấu.",
        },
      },
      {
        name: "variant (PixelMarker)",
        type: '"underline" | "highlight" | "badge"',
        defaultValue: '"underline"',
        description: {
          en: "Inline text emphasis presentation.",
          vi: "Kiểu hiển thị nhấn mạnh chữ (gạch chân, highlight hoặc badge).",
        },
      },
    ],
  },
];

export const PHASE12_BLOCKS: readonly CatalogItem[] = [
  {
    name: "pixel-palette-picker",
    title: "Pixel Palette Picker",
    kind: "block",
    isNew: true,
    exportsList: [
      "PixelPalettePicker",
      "PIXEL_STUDIO_PALETTES",
      "buildGplPalette",
      "buildCssPaletteVars",
    ],
    summary: {
      en: "5-swatch pixel palette workbench with 6 curated presets, live 16×16 SVG sprite recolor preview, CSS/JSON copy, and .gpl GIMP palette export.",
      vi: "Bảng pha 5 sắc độ pixel với 6 preset tuyển chọn, xem trước đổi màu sprite 16×16 trực tiếp, chép CSS/JSON và tải tệp bảng màu .gpl.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent", "--nb-accent-fg"],
    props: [
      {
        name: "defaultPreset",
        type: "PixelPalettePresetId",
        defaultValue: '"sakura-dusk"',
        description: {
          en: "Initial curated 5-color palette preset.",
          vi: "Preset 5 màu mặc định khi khởi tạo.",
        },
      },
      {
        name: "colors / onColorsChange",
        type: "readonly string[] / (colors) => void",
        defaultValue: "undefined",
        description: {
          en: "Controlled 5-swatch tuple [ink, shadow, midtone, highlight, accent].",
          vi: "Kiểm soát mảng 5 màu [ink, shadow, midtone, highlight, accent].",
        },
      },
      {
        name: "defaultSprite",
        type: '"slime-hero" | "star-lantern" | "mini-pagoda"',
        defaultValue: '"slime-hero"',
        description: {
          en: "Initial crisp 16×16 preview sprite.",
          vi: "Sprite 16×16 xem trước ban đầu.",
        },
      },
      {
        name: "cssPrefix",
        type: "string",
        defaultValue: '"--nb-pal"',
        description: {
          en: "Custom CSS variable prefix for exported CSS snippets.",
          vi: "Tiền tố biến CSS khi xuất mã CSS.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "Bilingual EN/VI labels and export feedback.",
          vi: "Chuyển đổi giao diện song ngữ EN/VI.",
        },
      },
    ],
  },
  {
    name: "pixel-export-panel",
    title: "Pixel Export Panel",
    kind: "block",
    isNew: true,
    exportsList: ["PixelExportPanel", "buildExportManifest"],
    summary: {
      en: "Asset export configuration panel supporting PNG/SVG/CSS/JSON tabs, 1×–8× integer scaling, Bayer dither hints, live manifest preview, and copy/export actions.",
      vi: "Bảng cấu hình xuất asset hỗ trợ định dạng PNG/SVG/CSS/JSON, phóng tỉ lệ nguyên 1×–8×, tùy chọn dither Bayer 4×4, preview manifest trực tiếp và nút Copy/Export.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent", "--nb-accent-fg"],
    props: [
      {
        name: "baseWidth / baseHeight",
        type: "number",
        defaultValue: "32 / 32",
        description: {
          en: "Logical sprite dimensions used to compute scaled output size.",
          vi: "Kích thước gốc (px) để tính toán kích thước đầu ra sau nhân tỉ lệ.",
        },
      },
      {
        name: "defaultFilename",
        type: "string",
        defaultValue: '"sprite-hero.png"',
        description: {
          en: "Initial output filename (extension updates automatically with format).",
          vi: "Tên file mặc định (đuôi file tự đổi khi chuyển định dạng).",
        },
      },
      {
        name: "defaultFormat / defaultScale",
        type: '"png"|"svg"|"css"|"json" / 1|2|4|8',
        defaultValue: '"png" / 4',
        description: {
          en: "Starting file format tab and integer multiplier.",
          vi: "Định dạng và hệ số nhân tỉ lệ khởi tạo.",
        },
      },
      {
        name: "onExport",
        type: "(config: PixelExportConfig) => void",
        defaultValue: "undefined",
        description: {
          en: "Callback invoked when clicking the Export button.",
          vi: "Callback gọi khi người dùng bấm nút Export.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "Switches labels and manifest hints between EN and VI.",
          vi: "Chuyển ngôn ngữ nhãn và gợi ý giữa EN/VI.",
        },
      },
    ],
  },
  {
    name: "pixel-project-checklist",
    title: "Pixel Project Checklist",
    kind: "block",
    isNew: true,
    exportsList: ["PixelProjectChecklist", "DEFAULT_PIXEL_CHECKLIST"],
    summary: {
      en: "4-stage pixel production checklist (Sketch, Palette, Animate, Export) with 16-segment XP bar, stage filters, task creation, deletion, and 100% completion celebration.",
      vi: "Checklist sản xuất pixel 4 giai đoạn (Phác thảo, Bảng màu, Hoạt ảnh, Xuất file) kèm thanh XP 16 đoạn, bộ lọc, thêm/xóa đầu việc và hiệu ứng hoàn tất 100%.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent", "--nb-success"],
    props: [
      {
        name: "items / onItemsChange",
        type: "PixelChecklistItem[] / (items) => void",
        defaultValue: "undefined",
        description: {
          en: "Controlled checklist array and change handler.",
          vi: "Danh sách công việc controlled và hàm cập nhật.",
        },
      },
      {
        name: "defaultItems",
        type: "PixelChecklistItem[]",
        defaultValue: "DEFAULT_PIXEL_CHECKLIST",
        description: {
          en: "Initial items when used uncontrolled.",
          vi: "Danh sách mặc định khi dùng uncontrolled.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "Switches stage titles, task copy, and celebration banner between EN and VI.",
          vi: "Chuyển đổi nhãn giai đoạn, công việc và thông báo chúc mừng EN/VI.",
        },
      },
    ],
  },
  {
    name: "pixel-prompt-library",
    title: "Pixel Prompt Library",
    kind: "block",
    isNew: true,
    exportsList: ["PixelPromptLibrary", "PIXEL_PROMPT_TEMPLATES", "composePixelPrompt"],
    summary: {
      en: "Structured pixel art prompt workbench featuring 8 templates linked to nbl-* skills, category filters, search, bit-depth/lighting/dither/palette modifiers, and editable output.",
      vi: "Thư viện mẫu prompt pixel art với 8 template gắn skill nbl-*, bộ lọc nhóm, tìm kiếm, chip chỉnh Bit Depth/Ánh sáng/Dithering/Bảng màu và ô biên tập trực tiếp.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent", "--nb-accent-fg"],
    props: [
      {
        name: "defaultCategory",
        type: '"all" | "landscape" | "sprite" | "lighting" | "ui"',
        defaultValue: '"all"',
        description: {
          en: "Initial template category filter.",
          vi: "Bộ lọc nhóm prompt mặc định.",
        },
      },
      {
        name: "defaultModifiers",
        type: "Partial<PixelPromptModifiers>",
        defaultValue: "undefined",
        description: {
          en: "Preset bit depth, lighting, dithering, and mood palette chips.",
          vi: "Thiết lập mặc định cho Bit Depth, ánh sáng, dither và bảng màu.",
        },
      },
      {
        name: "onSelectPrompt",
        type: "(prompt, template) => void",
        defaultValue: "undefined",
        description: {
          en: "Fires when the user copies or sends the composed prompt.",
          vi: "Callback khi người dùng sao chép hoặc chọn dùng prompt.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "Switches prompt templates and UI copy between EN and VI.",
          vi: "Chuyển đổi ngôn ngữ template và giao diện EN/VI.",
        },
      },
    ],
  },
  {
    name: "pixel-speech-bubble",
    title: "Pixel Speech Bubble",
    kind: "block",
    isNew: true,
    exportsList: ["SpeechBubble", "MessageAttachment", "MessageScroller"],
    summary: {
      en: "Stepped pixel speech bubbles with crisp SVG tails, status & emoji reactions, file attachment cards, and a smart reading-position message scroller.",
      vi: "Bong bóng hội thoại pixel bậc thang với đuôi SVG sắc nét, trạng thái/reaction, thẻ đính kèm file và khung cuộn thông minh giữ nguyên vị trí đọc.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-accent", "--nb-accent-fg", "--nb-border"],
    props: [
      {
        name: "variant",
        type: '"incoming" | "outgoing" | "system"',
        defaultValue: '"incoming"',
        description: {
          en: "Controls bubble alignment, tail edge, and accent fill.",
          vi: "Điều khiển căn lề, hướng đuôi và màu nền bong bóng.",
        },
      },
      {
        name: "sender / timestamp / status",
        type: 'string / string / "sending"|"sent"|"read"',
        defaultValue: "undefined",
        description: {
          en: "Header sender label, time, and delivery receipt state.",
          vi: "Tên người gửi, thời gian và trạng thái đã gửi/đã đọc.",
        },
      },
      {
        name: "reactions / onReactionClick",
        type: "SpeechBubbleReaction[] / fn",
        defaultValue: "undefined",
        description: {
          en: "Interactive emoji reaction pills with 8-bit click SFX.",
          vi: "Các nút reaction tương tác có âm thanh 8-bit.",
        },
      },
      {
        name: "item (MessageAttachment)",
        type: "MessageAttachmentItem",
        defaultValue: "required",
        description: {
          en: "Attachment metadata (name, size, kind, preview/download/remove callbacks).",
          vi: "Thông tin tệp đính kèm (tên, dung lượng, loại, callback xem/tải/xóa).",
        },
      },
      {
        name: "unreadCount (MessageScroller)",
        type: "number",
        defaultValue: "0",
        description: {
          en: "Displays the floating 'New messages ↓' jump button when scrolled up.",
          vi: "Hiện nút nổi 'Tin mới ↓' kèm số lượng khi đang cuộn đọc tin cũ.",
        },
      },
    ],
  },
  {
    name: "pixel-questionnaire",
    title: "Pixel Questionnaire",
    kind: "block",
    isNew: true,
    exportsList: ["PixelQuestionnaire"],
    summary: {
      en: "Inline single/multi-choice decision card with pixel keycaps (1..9), keyboard selection shortcuts, custom 'Other' input, and editable submission summary.",
      vi: "Thẻ lấy ý kiến inline chọn 1 hoặc nhiều với phím keycap (1..9), phím tắt bàn phím, ô nhập 'Khác' tự do và tóm tắt kết quả cho phép đổi lại.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-accent", "--nb-accent-fg", "--nb-border"],
    props: [
      {
        name: "question / subtitle / badge",
        type: "string",
        defaultValue: "required / undefined",
        description: {
          en: "Prompt heading, helper description, and optional top badge.",
          vi: "Câu hỏi chính, mô tả phụ và badge tùy chọn.",
        },
      },
      {
        name: "options",
        type: "QuestionnaireOption[]",
        defaultValue: "required",
        description: {
          en: "Selectable choices with id, label, optional description/badge.",
          vi: "Danh sách lựa chọn gồm id, label và mô tả/badge tùy chọn.",
        },
      },
      {
        name: "mode",
        type: '"single" | "multiple"',
        defaultValue: '"single"',
        description: {
          en: "Switches between pixel radio and checkbox behavior.",
          vi: "Chuyển giữa chế độ chọn 1 (radio) và nhiều (checkbox).",
        },
      },
      {
        name: "allowOther / allowEdit",
        type: "boolean",
        defaultValue: "false / true",
        description: {
          en: "Enables custom free-text option and editing after submit.",
          vi: "Bật ô nhập 'Khác' và nút sửa lại lựa chọn sau khi xác nhận.",
        },
      },
      {
        name: "onSubmit / locale",
        type: '(result) => void / "en" | "vi"',
        defaultValue: 'undefined / "en"',
        description: {
          en: "Called upon confirmation; switches copy between EN and VI.",
          vi: "Callback khi xác nhận; hỗ trợ ngôn ngữ EN/VI.",
        },
      },
    ],
  },
  {
    name: "pixel-execution-trace",
    title: "Pixel Execution Trace",
    kind: "block",
    isNew: true,
    exportsList: ["ExecutionTrace"],
    summary: {
      en: "Collapsible stepped execution timeline showing queued/running/success/warning/error states, step timing, Expand/Collapse all, and copyable monospace payloads.",
      vi: "Dòng thời gian thực thi dạng bậc thang hiển thị trạng thái queued/running/success/warning/error, thời lượng, nút Mở/Thu tất cả và sao chép payload monospace.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-success", "--nb-danger"],
    props: [
      {
        name: "title",
        type: "string",
        defaultValue: "required",
        description: {
          en: "Trace header title displayed beside progress counter and duration.",
          vi: "Tiêu đề trace hiển thị cạnh bộ đếm bước và tổng thời gian.",
        },
      },
      {
        name: "steps",
        type: "ExecutionTraceStep[]",
        defaultValue: "required",
        description: {
          en: "Ordered list of steps with status, durationMs, summary, detail, input, output, or error.",
          vi: "Danh sách các bước kèm trạng thái, thời gian và payload input/output/error.",
        },
      },
      {
        name: "defaultExpandAll",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Opens every step payload on initial render.",
          vi: "Mở sẵn toàn bộ payload các bước khi hiển thị.",
        },
      },
      {
        name: "onCopyPayload / locale",
        type: '(stepId, payload) => void / "en" | "vi"',
        defaultValue: 'undefined / "en"',
        description: {
          en: "Optional copy listener and EN/VI interface labels.",
          vi: "Callback khi sao chép payload và ngôn ngữ EN/VI.",
        },
      },
    ],
  },
  {
    name: "pixel-full-chat",
    title: "Pixel Full Chat",
    kind: "block",
    isNew: true,
    exportsList: ["PixelFullChat", "DEFAULT_CHAT_ROOMS"],
    summary: {
      en: "Complete multi-room studio messaging suite uniting SpeechBubble, MessageAttachment, MessageScroller, PixelQuestionnaire, ExecutionTrace, per-room draft persistence, and mobile room drawer.",
      vi: "Bộ chat đa phòng hoàn chỉnh kết hợp SpeechBubble, MessageAttachment, MessageScroller, PixelQuestionnaire, ExecutionTrace, lưu bản nháp riêng từng phòng và drawer phòng trên mobile.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: [
      "nibble-styles",
      "nibble-provider",
      "pixel-icons",
      "pixel-speech-bubble",
      "pixel-questionnaire",
      "pixel-execution-trace",
    ],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-accent", "--nb-accent-fg", "--nb-border"],
    props: [
      {
        name: "rooms",
        type: "PixelChatRoom[]",
        defaultValue: "DEFAULT_CHAT_ROOMS",
        description: {
          en: "Room list with messages, attachments, inline questionnaires, and traces.",
          vi: "Danh sách phòng chat chứa tin nhắn, tệp đính kèm, questionnaire và trace.",
        },
      },
      {
        name: "defaultRoomId / activeRoomId",
        type: "string",
        defaultValue: "first room",
        description: {
          en: "Initial or controlled active room identifier.",
          vi: "ID phòng đang mở (uncontrolled hoặc controlled).",
        },
      },
      {
        name: "onSendMessage / autoReply",
        type: "callbacks",
        defaultValue: "undefined",
        description: {
          en: "Hook message dispatch to your backend or return an automatic local reply.",
          vi: "Gắn xử lý gửi tin nhắn thật hoặc trả về tin nhắn phản hồi tự động.",
        },
      },
      {
        name: "showSampleAttachButton",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Toggles quick demo attachment chip creator inside the composer.",
          vi: "Hiện/ẩn nút đính kèm tệp mẫu nhanh trong ô soạn thảo.",
        },
      },
      {
        name: "height / locale",
        type: 'number | string / "en" | "vi"',
        defaultValue: 'undefined / "en"',
        description: {
          en: "Fixed panel height and bilingual EN/VI labels.",
          vi: "Chiều cao khung chat và chuyển đổi ngôn ngữ EN/VI.",
        },
      },
    ],
  },
];
