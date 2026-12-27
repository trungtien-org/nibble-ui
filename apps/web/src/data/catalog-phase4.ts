import type { CatalogItem } from "./catalog";

export const PHASE4_COMPONENTS: readonly CatalogItem[] = [
  {
    name: "calendar",
    title: "Calendar",
    kind: "component",
    isNew: true,
    exportsList: ["Calendar", "formatDateKey", "normalizeDate"],
    summary: {
      en: "Interactive pixel calendar with single/range selection, ISO string support, event dots, EN/VI localization, and quick month picking.",
      vi: "Lịch pixel tương tác hỗ trợ chọn 1 ngày hoặc khoảng ngày, nhận trực tiếp chuỗi ISO, dấu sự kiện, song ngữ EN/VI và chọn nhanh tháng/năm.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-accent", "--nb-accent-fg", "--nb-border"],
    props: [
      {
        name: "mode",
        type: '"single" | "range"',
        defaultValue: '"single"',
        description: {
          en: "Select a single day or a start/end date range.",
          vi: "Chọn một ngày đơn hoặc khoảng từ ngày đến ngày.",
        },
      },
      {
        name: "value / defaultValue",
        type: "Date | string | null",
        defaultValue: "null",
        description: {
          en: "Accepts a Date object or local YYYY-MM-DD ISO string (no UTC shift).",
          vi: "Nhận Date hoặc chuỗi ISO YYYY-MM-DD theo giờ địa phương (không lệch múi giờ).",
        },
      },
      {
        name: "onChange",
        type: "(date: Date | null) => void",
        defaultValue: "undefined",
        description: {
          en: "Fired when a day is picked in single mode.",
          vi: "Gọi khi chọn ngày trong chế độ single.",
        },
      },
      {
        name: "rangeValue / onRangeChange",
        type: "{ from: DateInput; to: DateInput } / (range: DateRange) => void",
        defaultValue: "undefined",
        description: {
          en: "Controlled range endpoints (supports ISO strings) and change callback.",
          vi: "Cặp ngày bắt đầu/kết thúc (hỗ trợ chuỗi ISO) và callback khi thay đổi.",
        },
      },
      {
        name: "events",
        type: "Record<string, string | number>",
        defaultValue: "undefined",
        description: {
          en: 'Event indicator dots keyed by "YYYY-MM-DD" with tooltip label or count.',
          vi: 'Chấm đánh dấu sự kiện theo khóa "YYYY-MM-DD" kèm nhãn hoặc số lượng.',
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "Switches month names and weekday labels between English and Vietnamese.",
          vi: "Đổi tên tháng và thứ trong tuần sang tiếng Anh hoặc tiếng Việt.",
        },
      },
      {
        name: "weekStartsOn",
        type: "0 | 1",
        defaultValue: "1",
        description: {
          en: "First weekday column: 0 = Sunday, 1 = Monday.",
          vi: "Cột đầu tuần: 0 = Chủ nhật, 1 = Thứ hai.",
        },
      },
      {
        name: "minDate / maxDate",
        type: "Date | string",
        defaultValue: "undefined",
        description: {
          en: "Inclusive selectable date bounds.",
          vi: "Giới hạn ngày nhỏ nhất / lớn nhất có thể chọn.",
        },
      },
    ],
  },
  {
    name: "date-picker",
    title: "Date Picker",
    kind: "component",
    isNew: true,
    exportsList: ["DatePicker"],
    summary: {
      en: "Recessed pixel trigger paired with a Base UI popover and interactive Calendar supporting EN/VI formatting, ISO values, Today shortcut, and clear button.",
      vi: "Bộ chọn ngày pixel kết hợp nút mở dạng lõm, Base UI popover và Calendar tương tác kèm định dạng EN/VI, nhận chuỗi ISO, nút Hôm nay và Xóa.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons", "calendar"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-accent", "--nb-accent-fg", "--nb-danger", "--nb-border"],
    props: [
      {
        name: "mode",
        type: '"single" | "range"',
        defaultValue: '"single"',
        description: {
          en: "Pick a single date or a start–end date range.",
          vi: "Chọn 1 ngày hoặc khoảng ngày.",
        },
      },
      {
        name: "value / defaultValue",
        type: "Date | string | null",
        defaultValue: "null",
        description: {
          en: 'Pass Date or ISO string (e.g. "2026-12-27") with zero UTC timezone shift.',
          vi: 'Truyền trực tiếp Date hoặc chuỗi ISO (vd "2026-12-27"), không lệch ngày.',
        },
      },
      {
        name: "onChange",
        type: "(date: Date | null) => void",
        defaultValue: "undefined",
        description: {
          en: "Fired when a date is chosen or cleared.",
          vi: "Callback khi chọn ngày mới hoặc bấm xóa.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "Displays DD/MM/YYYY + Vietnamese UI when set to vi, YYYY-MM-DD for en.",
          vi: "Định dạng DD/MM/YYYY và nhãn tiếng Việt khi chọn vi, YYYY-MM-DD khi chọn en.",
        },
      },
      {
        name: "clearable",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Shows a compact clear button when a value is set.",
          vi: "Hiện nút xóa nhanh khi đã có ngày được chọn.",
        },
      },
      {
        name: "events",
        type: "Record<string, string | number>",
        defaultValue: "undefined",
        description: {
          en: "Forwards event markers to the embedded Calendar.",
          vi: "Chuyển tiếp dấu sự kiện vào Calendar bên trong.",
        },
      },
      {
        name: "error / disabled",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Validation error border highlight or disabled trigger state.",
          vi: "Làm nổi viền lỗi hoặc khóa nút chọn ngày.",
        },
      },
    ],
  },
  {
    name: "form-field",
    title: "Form Field",
    kind: "component",
    isNew: true,
    exportsList: ["FormField", "PasswordInput", "SearchInput", "NumberInput"],
    summary: {
      en: "Real-app form essentials: FormField with auto ARIA error/description wiring, PasswordInput visibility toggle, clearable SearchInput, and stepper NumberInput.",
      vi: "Bộ nhập liệu thực chiến: FormField tự nối ARIA lỗi/mô tả, PasswordInput ẩn/hiện mật khẩu, SearchInput có nút xóa và Esc, cùng NumberInput tăng giảm.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons", "input"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-accent", "--nb-danger", "--nb-border"],
    props: [
      {
        name: "label / htmlFor",
        type: "ReactNode / string",
        defaultValue: "undefined",
        description: {
          en: "Accessible field label linked to the control id.",
          vi: "Nhãn trường liên kết trực tiếp với id của ô nhập.",
        },
      },
      {
        name: "description / error",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Auto-injects aria-describedby and aria-invalid onto the child control.",
          vi: "Tự động gán aria-describedby và aria-invalid cho component con.",
        },
      },
      {
        name: "required",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Displays a danger-tinted required asterisk beside the label.",
          vi: "Hiển thị dấu * bắt buộc cạnh nhãn.",
        },
      },
      {
        name: "PasswordInput",
        type: "showPasswordLabel / hidePasswordLabel",
        defaultValue: '"Show/Hide password"',
        description: {
          en: "Wraps Input with an accessible eye/eye-off toggle and SFX.",
          vi: "Bọc Input kèm nút bật/tắt ẩn hiện mật khẩu và âm thanh.",
        },
      },
      {
        name: "SearchInput",
        type: "clearable / onClear",
        defaultValue: "clearable=true",
        description: {
          en: "Pre-wired SearchIcon leading slot, Escape-to-clear, and X button.",
          vi: "Tích hợp sẵn SearchIcon, bấm Esc để xóa nhanh và nút X.",
        },
      },
      {
        name: "NumberInput",
        type: "value / min / max / step / onValueChange",
        defaultValue: "step=1",
        description: {
          en: "Stepper spinbutton with clamping, keyboard arrows, and pixel +/- buttons.",
          vi: "Ô nhập số có nút +/- tăng giảm, giới hạn min/max và hỗ trợ phím mũi tên.",
        },
      },
    ],
  },
  {
    name: "tag-input",
    title: "Tag Input",
    kind: "component",
    isNew: true,
    exportsList: ["TagInput"],
    summary: {
      en: "Interactive pixel chip/tag input with Enter/comma entry, Backspace deletion, duplicate guard, maxTags cap, and one-click suggestions.",
      vi: "Ô gắn thẻ pixel hỗ trợ nhập bằng Enter hoặc dấu phẩy, xóa bằng Backspace, chống trùng, giới hạn maxTags và chip gợi ý bấm chọn nhanh.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-accent", "--nb-accent-fg", "--nb-danger", "--nb-border"],
    props: [
      {
        name: "value / defaultValue",
        type: "string[]",
        defaultValue: "[]",
        description: {
          en: "Controlled or initial array of tag strings.",
          vi: "Mảng thẻ đang chọn (controlled) hoặc giá trị ban đầu.",
        },
      },
      {
        name: "onChange",
        type: "(tags: string[]) => void",
        defaultValue: "undefined",
        description: {
          en: "Called whenever tags are added or removed.",
          vi: "Gọi mỗi khi thêm hoặc xóa thẻ.",
        },
      },
      {
        name: "maxTags",
        type: "number",
        defaultValue: "undefined",
        description: {
          en: "Caps total tags and displays a live X/N counter.",
          vi: "Giới hạn số lượng thẻ tối đa kèm bộ đếm X/N.",
        },
      },
      {
        name: "suggestions",
        type: "string[]",
        defaultValue: "[]",
        description: {
          en: "Renders quick-pick chips below the input (auto-hides selected ones).",
          vi: "Hiện các chip gợi ý phía dưới (tự ẩn thẻ đã thêm).",
        },
      },
      {
        name: "allowDuplicates",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Prevents case-insensitive duplicates by default.",
          vi: "Mặc định chặn thêm thẻ trùng không phân biệt hoa/thường.",
        },
      },
      {
        name: "error / disabled",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Error border styling or disabled read-only state.",
          vi: "Đổi viền báo lỗi hoặc khóa thao tác.",
        },
      },
    ],
  },
  {
    name: "popover",
    title: "Popover",
    kind: "component",
    isNew: true,
    exportsList: ["Popover", "PopoverTrigger", "PopoverPortal", "PopoverPositioner", "PopoverPopup", "PopoverClose"],
    summary: {
      en: "Anchored pixel popover overlay powered by Base UI with stepped frames, collision positioning, and composable close controls.",
      vi: "Cửa sổ nổi popover neo theo nút bấm xây trên Base UI với khung pixel bậc thang, tự căn vị trí và nút đóng linh hoạt.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: ["--nb-surface", "--nb-fg", "--nb-muted", "--nb-border", "--nb-shadow-color"],
    props: [
      {
        name: "open / defaultOpen",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Controlled or initial open state on <Popover>.",
          vi: "Trạng thái mở/đóng trên <Popover>.",
        },
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        defaultValue: "undefined",
        description: {
          en: "Callback invoked when opening or dismissing the popover.",
          vi: "Callback khi popover mở hoặc đóng.",
        },
      },
      {
        name: "sideOffset",
        type: "number",
        defaultValue: "6",
        description: {
          en: "Pixel gap between trigger and popup on <PopoverPositioner>.",
          vi: "Khoảng cách pixel giữa trigger và popup trên <PopoverPositioner>.",
        },
      },
      {
        name: "align / side",
        type: '"start" | "center" | "end" / "top" | "right" | "bottom" | "left"',
        defaultValue: '"center" / "bottom"',
        description: {
          en: "Anchor edge and alignment on <PopoverPositioner>.",
          vi: "Cạnh neo và căn lề của hộp popover.",
        },
      },
    ],
  },
  {
    name: "dropdown-menu",
    title: "Dropdown Menu",
    kind: "component",
    isNew: true,
    exportsList: [
      "DropdownMenu",
      "DropdownMenuTrigger",
      "DropdownMenuPortal",
      "DropdownMenuPositioner",
      "DropdownMenuPopup",
      "DropdownMenuItem",
      "DropdownMenuSeparator",
      "DropdownMenuGroup",
      "DropdownMenuGroupLabel",
    ],
    summary: {
      en: "Keyboard-navigable pixel dropdown menu powered by Base UI with groups, labels, separators, and destructive item styling.",
      vi: "Menu hành động thả xuống chuẩn bàn phím trên Base UI với phân nhóm, nhãn tiêu đề, vạch ngăn và mục hành động nguy hiểm.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: ["--nb-surface", "--nb-fg", "--nb-muted", "--nb-accent", "--nb-accent-fg", "--nb-danger", "--nb-border"],
    props: [
      {
        name: "open / onOpenChange",
        type: "boolean / (open: boolean) => void",
        defaultValue: "undefined",
        description: {
          en: "Optional controlled menu visibility on <DropdownMenu>.",
          vi: "Điều khiển trạng thái mở/đóng menu trên <DropdownMenu>.",
        },
      },
      {
        name: "sideOffset",
        type: "number",
        defaultValue: "6",
        description: {
          en: "Gap between trigger and popup on <DropdownMenuPositioner>.",
          vi: "Khoảng cách giữa nút mở và menu trên <DropdownMenuPositioner>.",
        },
      },
      {
        name: "destructive",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Prop on <DropdownMenuItem> tinting the action with --nb-danger.",
          vi: "Prop trên <DropdownMenuItem> tô màu cảnh báo đỏ cho hành động xóa/nguy hiểm.",
        },
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Disables selection on an individual item.",
          vi: "Vô hiệu hóa chọn một mục menu cụ thể.",
        },
      },
    ],
  },
  {
    name: "pagination",
    title: "Pagination",
    kind: "component",
    isNew: true,
    exportsList: ["Pagination"],
    summary: {
      en: "Crisp pixel pagination control with smart ellipsis collapsing, compact mobile mode, keyboard focus, and 8-bit click FX.",
      vi: "Thanh phân trang pixel với rút gọn dấu ba chấm thông minh, chế độ compact gọn cho mobile và âm thanh click 8-bit.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-accent", "--nb-accent-fg", "--nb-border"],
    props: [
      {
        name: "page",
        type: "number",
        defaultValue: "required",
        description: {
          en: "Current 1-indexed active page.",
          vi: "Số trang hiện tại (bắt đầu từ 1).",
        },
      },
      {
        name: "totalPages",
        type: "number",
        defaultValue: "required",
        description: {
          en: "Total available pages (>= 1).",
          vi: "Tổng số trang (>= 1).",
        },
      },
      {
        name: "onPageChange",
        type: "(page: number) => void",
        defaultValue: "required",
        description: {
          en: "Callback invoked when selecting another page.",
          vi: "Callback khi người dùng chuyển trang.",
        },
      },
      {
        name: "siblingCount",
        type: "number",
        defaultValue: "1",
        description: {
          en: "Number of neighboring pages shown beside the active page.",
          vi: "Số trang lân cận hiển thị quanh trang đang mở.",
        },
      },
      {
        name: "compact",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: 'Displays compact "Prev  2 / 12  Next" layout for narrow screens.',
          vi: 'Hiển thị dạng gọn "‹  2 / 12  ›" phù hợp màn hình hẹp.',
        },
      },
    ],
  },
  {
    name: "breadcrumb",
    title: "Breadcrumb",
    kind: "component",
    isNew: true,
    exportsList: ["Breadcrumb", "BreadcrumbList", "BreadcrumbItem", "BreadcrumbLink", "BreadcrumbSeparator", "BreadcrumbPage"],
    summary: {
      en: "Semantic pixel breadcrumb navigation trail with wrapping layout, ChevronRight separators, and accessible aria-current page state.",
      vi: "Đường dẫn điều hướng breadcrumb ngữ nghĩa hỗ trợ tự xuống dòng gọn trên mobile, dấu phân cách pixel và aria-current chuẩn.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "pixel-icons"],
    tokens: ["--nb-fg", "--nb-muted", "--nb-accent"],
    props: [
      {
        name: "BreadcrumbList",
        type: "ol props",
        defaultValue: "—",
        description: {
          en: "Flex-wrap ordered list keeping deep paths neat on mobile.",
          vi: "Danh sách <ol> tự động wrap để không tràn trên mobile.",
        },
      },
      {
        name: "BreadcrumbLink",
        type: "a props",
        defaultValue: "—",
        description: {
          en: "Interactive ancestor link highlighted with --nb-accent on hover.",
          vi: "Liên kết trang cha nổi màu --nb-accent khi hover.",
        },
      },
      {
        name: "BreadcrumbSeparator",
        type: "li props",
        defaultValue: "<ChevronRightIcon />",
        description: {
          en: "Pass custom children (e.g. '/') or use the default pixel chevron.",
          vi: "Có thể truyền ký tự tùy chỉnh (vd '/') hoặc dùng chevron mặc định.",
        },
      },
      {
        name: "BreadcrumbPage",
        type: "span props",
        defaultValue: "—",
        description: {
          en: "Current page label rendered with aria-current=\"page\".",
          vi: "Tên trang hiện tại có gắn aria-current=\"page\".",
        },
      },
    ],
  },
  {
    name: "sheet",
    title: "Sheet",
    kind: "component",
    isNew: true,
    exportsList: [
      "Sheet",
      "SheetTrigger",
      "SheetPortal",
      "SheetBackdrop",
      "SheetPopup",
      "SheetHeader",
      "SheetTitle",
      "SheetDescription",
      "SheetBody",
      "SheetFooter",
      "SheetClose",
    ],
    summary: {
      en: "Slide-in pixel drawer panel powered by Base UI Dialog supporting left, right, and bottom orientations with themed titlebar.",
      vi: "Ngăn kéo trượt pixel xây trên Base UI Dialog hỗ trợ mở từ trái, phải hoặc cạnh dưới kèm thanh tiêu đề theo theme.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-border", "--nb-accent"],
    props: [
      {
        name: "side",
        type: '"left" | "right" | "bottom"',
        defaultValue: '"right"',
        description: {
          en: "Viewport edge on <SheetPopup> from which the drawer appears.",
          vi: "Cạnh màn hình nơi ngăn kéo trượt ra (trên <SheetPopup>).",
        },
      },
      {
        name: "open / onOpenChange",
        type: "boolean / (open: boolean) => void",
        defaultValue: "undefined",
        description: {
          en: "Controlled open state on <Sheet>.",
          vi: "Trạng thái mở/đóng (controlled) trên <Sheet>.",
        },
      },
      {
        name: "showClose / closeLabel",
        type: "boolean / string",
        defaultValue: 'true / "Close"',
        description: {
          en: "Controls built-in close button visibility and aria-label on <SheetHeader>.",
          vi: "Ẩn/hiện và đặt aria-label cho nút đóng trên <SheetHeader>.",
        },
      },
    ],
  },
  {
    name: "alert",
    title: "Alert",
    kind: "component",
    isNew: true,
    exportsList: ["Alert", "AlertTitle", "AlertDescription", "alertVariants"],
    summary: {
      en: "Multi-era pixel inline alert and edge-to-edge banner with 5 semantic variants, action slot, custom icon override, and dismiss state.",
      vi: "Khung thông báo nội tuyến và banner toàn chiều ngang với 5 biến thể ngữ nghĩa, khe nút hành động, đổi icon và nút đóng.",
    },
    dependencies: ["class-variance-authority", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-info", "--nb-success", "--nb-warning", "--nb-danger", "--nb-border"],
    props: [
      {
        name: "variant",
        type: '"info" | "success" | "warning" | "danger" | "neutral"',
        defaultValue: '"info"',
        description: {
          en: "Semantic accent color and default crisp pixel icon.",
          vi: "Màu ngữ nghĩa và biểu tượng pixel mặc định.",
        },
      },
      {
        name: "banner",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Renders as a full-width top/inline banner without side borders.",
          vi: "Hiển thị dạng dải banner tràn ngang không viền hai bên.",
        },
      },
      {
        name: "dismissible / onDismiss",
        type: "boolean / () => void",
        defaultValue: "false",
        description: {
          en: "Adds a dismiss X button with 8-bit click FX.",
          vi: "Hiện nút đóng X kèm âm thanh click 8-bit.",
        },
      },
      {
        name: "action",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Optional button or link slot aligned to the right (wraps cleanly on mobile).",
          vi: "Nút hoặc liên kết thao tác bên phải (tự xuống dòng gọn trên mobile).",
        },
      },
      {
        name: "icon",
        type: "ReactNode | null",
        defaultValue: "auto",
        description: {
          en: "Override the default icon or pass null to hide it.",
          vi: "Thay icon mặc định hoặc truyền null để ẩn.",
        },
      },
    ],
  },
  {
    name: "alert-dialog",
    title: "Alert Dialog",
    kind: "component",
    isNew: true,
    exportsList: [
      "AlertDialog",
      "AlertDialogTrigger",
      "AlertDialogPortal",
      "AlertDialogBackdrop",
      "AlertDialogPopup",
      "AlertDialogHeader",
      "AlertDialogTitle",
      "AlertDialogDescription",
      "AlertDialogFooter",
      "AlertDialogAction",
      "AlertDialogCancel",
    ],
    summary: {
      en: "Accessible modal confirmation dialog powered by Base UI with 4 semantic tones (info, success, warning, danger) and 8-bit open/confirm/error SFX.",
      vi: "Hộp thoại popup xác nhận chuẩn truy cập trên Base UI với 4 sắc thái (info, success, warning, danger) và âm thanh mở/xác nhận/lỗi 8-bit.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-accent", "--nb-success", "--nb-warning", "--nb-danger", "--nb-border"],
    props: [
      {
        name: "tone",
        type: '"info" | "success" | "warning" | "danger"',
        defaultValue: '"info"',
        description: {
          en: "Applied to <AlertDialogPopup> header, border tint, icon, and confirm button.",
          vi: "Áp dụng cho header, viền, icon và nút xác nhận trong <AlertDialogPopup>.",
        },
      },
      {
        name: "sound",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Plays open/confirm/error SFX when provider soundEnabled is true.",
          vi: "Phát âm thanh open/confirm/error khi provider bật SFX.",
        },
      },
      {
        name: "AlertDialogAction / Cancel",
        type: "BaseAlertDialog.Close props",
        defaultValue: "—",
        description: {
          en: "Primary confirm button (inherits tone) and secondary cancel button.",
          vi: "Nút xác nhận chính (kế thừa tone) và nút hủy phụ.",
        },
      },
    ],
  },
  {
    name: "file-dropzone",
    title: "File Dropzone",
    kind: "component",
    isNew: true,
    exportsList: ["FileDropzone"],
    summary: {
      en: "Pixel drag-and-drop file uploader with MIME/extension & size validation, image previews, segmented pixel upload progress, and file list management.",
      vi: "Vùng kéo thả tải tệp pixel có kiểm tra định dạng & dung lượng, ảnh thumbnail xem trước, thanh tiến độ chia ô pixel và quản lý danh sách tệp.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-accent", "--nb-accent-fg", "--nb-success", "--nb-danger", "--nb-border"],
    props: [
      {
        name: "accept",
        type: "string",
        defaultValue: "undefined",
        description: {
          en: 'Comma-separated MIME types or extensions (e.g. "image/*,.pdf,.json").',
          vi: 'Danh sách MIME hoặc đuôi file chấp nhận (vd "image/*,.pdf,.json").',
        },
      },
      {
        name: "multiple / maxFiles",
        type: "boolean / number",
        defaultValue: "true / 5",
        description: {
          en: "Allow multiple uploads and limit the total file count.",
          vi: "Cho phép tải nhiều tệp và giới hạn số lượng tối đa.",
        },
      },
      {
        name: "maxSizeBytes",
        type: "number",
        defaultValue: "5242880 (5 MB)",
        description: {
          en: "Rejects files larger than this byte threshold via onReject.",
          vi: "Từ chối tệp vượt quá dung lượng này và báo qua onReject.",
        },
      },
      {
        name: "simulateUpload",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Animates a segmented 10-cell pixel upload progress bar to 100%.",
          vi: "Chạy hoạt ảnh thanh tiến độ 10 ô pixel tới 100%.",
        },
      },
      {
        name: "files / onFilesChange / onReject",
        type: "UploadedFileItem[] / callbacks",
        defaultValue: "undefined",
        description: {
          en: "Controlled file list plus callbacks for changes and validation errors.",
          vi: "Danh sách tệp controlled cùng callback cập nhật và báo lỗi validate.",
        },
      },
      {
        name: "label / hint / browseLabel",
        type: "ReactNode / string",
        defaultValue: "EN defaults",
        description: {
          en: "Fully customizable bilingual copy for dropzone prompt and button.",
          vi: "Tùy chỉnh toàn bộ chữ hiển thị EN/VI cho khung kéo thả và nút chọn tệp.",
        },
      },
    ],
  },
];

export const PHASE4_BLOCKS: readonly CatalogItem[] = [
  {
    name: "data-table",
    title: "Data Table",
    kind: "block",
    isNew: true,
    exportsList: ["DataTable"],
    summary: {
      en: "Multi-era pixel data table with instant search, column sorting, optional rowKey (auto-reads row.id), row selection with bulk actions, and pagination.",
      vi: "Bảng dữ liệu pixel đa thời đại có tìm kiếm tức thì, sắp xếp cột, tự động lấy row.id (không bắt buộc rowKey), chọn nhiều kèm hành động hàng loạt và phân trang.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-accent", "--nb-accent-fg", "--nb-border"],
    props: [
      {
        name: "data",
        type: "T[]",
        defaultValue: "required",
        description: {
          en: "Array of row records to search, sort, select, and paginate.",
          vi: "Mảng dữ liệu hàng cần hiển thị, lọc, sắp xếp và phân trang.",
        },
      },
      {
        name: "columns",
        type: "DataTableColumn<T>[]",
        defaultValue: "required",
        description: {
          en: "Column definitions ({ key, header, sortable?, align?, render? }).",
          vi: "Khai báo cột ({ key, header, sortable?, align?, render? }).",
        },
      },
      {
        name: "rowKey",
        type: "keyof T | ((row: T, index: number) => string)",
        defaultValue: "auto row.id ?? index",
        description: {
          en: "Optional! Automatically resolves row.id when present, falling back to row index.",
          vi: "Tùy chọn! Tự lấy row.id nếu có, hoặc index khi không khai báo.",
        },
      },
      {
        name: "searchable / pageSize",
        type: "boolean / number",
        defaultValue: "true / 5",
        description: {
          en: "Enables live toolbar search input and rows-per-page limit.",
          vi: "Bật ô tìm kiếm trực tiếp và số hàng mỗi trang.",
        },
      },
      {
        name: "selectable / bulkActions",
        type: "boolean / (rows: T[]) => ReactNode",
        defaultValue: "false",
        description: {
          en: "Adds page checkboxes and reveals a bulk-action bar when rows are selected.",
          vi: "Thêm checkbox chọn nhiều và hiện thanh thao tác hàng loạt.",
        },
      },
      {
        name: "onRowClick",
        type: "(row: T, index: number) => void",
        defaultValue: "undefined",
        description: {
          en: "Fired when clicking non-interactive space on a table row.",
          vi: "Gọi khi bấm vào vùng trống của một hàng.",
        },
      },
    ],
  },
  {
    name: "data-flow",
    title: "Data Flow",
    kind: "block",
    isNew: true,
    exportsList: ["DataFlow"],
    summary: {
      en: "Interactive pixel pipeline visualizer with animated pixel packets, Run/Step/Simulate Error/Reset controls, initialPayload + live transform propagation, and JSON inspector.",
      vi: "Sơ đồ luồng dữ liệu pixel tương tác với gói tin chạy động, nút Chạy/Từng bước/Giả lập lỗi/Reset, truyền dữ liệu thật qua initialPayload + transform và trình soi JSON.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-bg", "--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-accent", "--nb-accent-fg", "--nb-success", "--nb-danger", "--nb-border"],
    props: [
      {
        name: "nodes",
        type: "DataFlowNode[]",
        defaultValue: "required",
        description: {
          en: "Pipeline stages ({ id, label, role?, latencyMs?, transform?, inputPayload?, outputPayload? }).",
          vi: "Danh sách các bước xử lý kèm hàm transform() chuyển đổi dữ liệu trực tiếp.",
        },
      },
      {
        name: "initialPayload",
        type: "unknown",
        defaultValue: "undefined",
        description: {
          en: "Live payload fed into the first node and transformed automatically downstream.",
          vi: "Dữ liệu đầu vào sống truyền thẳng vào node đầu tiên và biến đổi xuyên suốt pipeline.",
        },
      },
      {
        name: "stepDelayMs",
        type: "number",
        defaultValue: "450",
        description: {
          en: "Delay in ms per pipeline stage during Run Flow animation.",
          vi: "Thời gian trễ mỗi bước (ms) khi chạy hoạt ảnh Run Flow.",
        },
      },
      {
        name: "autoRun / interactive",
        type: "boolean",
        defaultValue: "false / true",
        description: {
          en: "Auto-start on mount and toggle toolbar execution buttons.",
          vi: "Tự chạy khi mount và bật/tắt thanh nút điều khiển.",
        },
      },
      {
        name: "onRunComplete",
        type: "(result: DataFlowRunResult) => void",
        defaultValue: "undefined",
        description: {
          en: "Receives final status (success/error), failedNodeId, and evaluated node payloads.",
          vi: "Nhận trạng thái kết thúc, node lỗi và toàn bộ payload đã xử lý.",
        },
      },
    ],
  },
  {
    name: "timeline",
    title: "Stepper & Activity Feed",
    kind: "block",
    isNew: true,
    exportsList: ["Stepper", "ActivityFeed"],
    summary: {
      en: "Multi-era pixel workflow Stepper (horizontal/vertical responsive) and filterable ActivityFeed timeline with semantic pixel event markers.",
      vi: "Stepper quy trình nhiều bước (tự xếp dọc trên mobile) và dòng thời gian ActivityFeed có bộ lọc theo loại sự kiện.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-accent", "--nb-accent-fg", "--nb-success", "--nb-warning", "--nb-info", "--nb-danger", "--nb-border"],
    props: [
      {
        name: "Stepper.steps",
        type: "StepperStep[]",
        defaultValue: "required",
        description: {
          en: "Ordered steps ({ id, title, description?, status? }).",
          vi: "Danh sách các bước ({ id, title, description?, status? }).",
        },
      },
      {
        name: "Stepper.activeStep / onStepChange",
        type: "number / (index: number) => void",
        defaultValue: "0",
        description: {
          en: "Current step index and interactive click handler.",
          vi: "Chỉ số bước hiện tại và callback khi người dùng bấm chọn bước.",
        },
      },
      {
        name: "Stepper.orientation",
        type: '"horizontal" | "vertical"',
        defaultValue: '"horizontal"',
        description: {
          en: "Stacks cleanly vertically on narrow mobile viewports automatically.",
          vi: "Tự động xếp dọc gọn gàng khi xem trên màn hình mobile nhỏ.",
        },
      },
      {
        name: "ActivityFeed.items",
        type: "ActivityFeedItem[]",
        defaultValue: "required",
        description: {
          en: "Timeline entries ({ id, title, description?, timestamp, actor?, kind?, meta? }).",
          vi: "Các mục sự kiện ({ id, title, description?, timestamp, actor?, kind?, meta? }).",
        },
      },
      {
        name: "ActivityFeed.filterable / maxVisible",
        type: "boolean / number",
        defaultValue: "true / undefined",
        description: {
          en: "Filter chips for all/info/success/warning/error plus Show all toggle.",
          vi: "Chip lọc all/info/success/warning/error và nút xem thêm khi vượt maxVisible.",
        },
      },
    ],
  },
  {
    name: "pixel-chart",
    title: "Pixel Chart",
    kind: "block",
    isNew: true,
    exportsList: ["PixelChart"],
    summary: {
      en: "Crisp-edge pixel SVG Bar & Stepped Line chart with theme-aware palette, segmented bars, secondary comparison series, and interactive tooltips.",
      vi: "Biểu đồ SVG pixel sắc nét dạng cột chia ô & đường bậc thang, tự đổi màu theo theme, hỗ trợ chuỗi so sánh phụ và tooltip tương tác.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-accent", "--nb-accent-fg", "--nb-success", "--nb-danger", "--nb-border"],
    props: [
      {
        name: "data",
        type: "PixelChartPoint[]",
        defaultValue: "required",
        description: {
          en: "Series points ({ label, value, secondaryValue?, meta? }).",
          vi: "Dữ liệu điểm ({ label, value, secondaryValue?, meta? }).",
        },
      },
      {
        name: "type / allowToggleType",
        type: '"bar" | "line" / boolean',
        defaultValue: '"bar" / true',
        description: {
          en: "Initial chart style and optional header Bar/Line toggle.",
          vi: "Kiểu biểu đồ mặc định và nút chuyển đổi Bar/Line trực tiếp.",
        },
      },
      {
        name: "unit / height",
        type: "string / number",
        defaultValue: '"" / 180',
        description: {
          en: "Axis/tooltip unit suffix and plot area height in pixels.",
          vi: "Đơn vị hiển thị trên trục/tooltip và chiều cao vùng vẽ (px).",
        },
      },
      {
        name: "showGrid / interactive",
        type: "boolean",
        defaultValue: "true / true",
        description: {
          en: "Toggle dashed pixel gridlines and hover/focus/click tooltips.",
          vi: "Bật/tắt đường lưới nét đứt và tooltip khi hover/focus/click.",
        },
      },
    ],
  },
  {
    name: "notification-center",
    title: "Notification Center",
    kind: "block",
    isNew: true,
    exportsList: ["NotificationCenter"],
    summary: {
      en: "Pixel notification bell popup and inline inbox with unread counter badge, All/Unread tabs, category indicators, mark-as-read, dismiss, and clear all.",
      vi: "Trung tâm thông báo dạng chuông popup hoặc hộp thư nhúng trực tiếp với badge chưa đọc, tab Tất cả/Chưa đọc, màu phân loại, đánh dấu đã đọc và xóa.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-accent", "--nb-accent-fg", "--nb-info", "--nb-success", "--nb-warning", "--nb-danger", "--nb-border"],
    props: [
      {
        name: "notifications",
        type: "NotificationItem[]",
        defaultValue: "required",
        description: {
          en: "List of items ({ id, title, message?, timestamp?, kind?, read?, actionLabel?, onAction? }).",
          vi: "Danh sách thông báo ({ id, title, message?, timestamp?, kind?, read?, actionLabel?, onAction? }).",
        },
      },
      {
        name: "inline",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Renders the notification panel directly inline instead of a bell popover.",
          vi: "Hiển thị trực tiếp dạng bảng thay vì ẩn trong nút chuông popup.",
        },
      },
      {
        name: "align",
        type: '"left" | "right"',
        defaultValue: '"right"',
        description: {
          en: "Horizontal anchor edge for the dropdown popup panel.",
          vi: "Căn lề trái hoặc phải cho hộp thông báo thả xuống.",
        },
      },
      {
        name: "onMarkRead / onMarkAllRead",
        type: "(id: string) => void / () => void",
        defaultValue: "undefined",
        description: {
          en: "Callbacks to mark one item or all items as read.",
          vi: "Callback đánh dấu đã đọc từng mục hoặc toàn bộ.",
        },
      },
      {
        name: "onDismiss / onClearAll",
        type: "(id: string) => void / () => void",
        defaultValue: "undefined",
        description: {
          en: "Callbacks to dismiss a single alert or clear the inbox.",
          vi: "Callback xóa một mục hoặc dọn sạch toàn bộ thông báo.",
        },
      },
      {
        name: "Localization props",
        type: "allLabel / unreadLabel / markAllReadLabel / clearAllLabel...",
        defaultValue: "EN defaults",
        description: {
          en: "Pass localized strings to translate every button and empty state.",
          vi: "Truyền nhãn tiếng Việt/Anh để dịch toàn bộ nút và trạng thái trống.",
        },
      },
    ],
  },
  {
    name: "kanban-board",
    title: "Kanban Board & Draggable Frame",
    kind: "block",
    isNew: true,
    exportsList: ["KanbanBoard", "DraggableFrame"],
    summary: {
      en: "Drag-and-drop pixel Kanban board with keyboard arrow transfers, quick card creation, and a pointer-draggable floating panel frame clamped to its parent.",
      vi: "Bảng Kanban kéo thả pixel có nút chuyển cột bằng bàn phím, thêm thẻ nhanh và khung nổi DraggableFrame kéo tự do có giới hạn biên.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-accent", "--nb-accent-fg", "--nb-info", "--nb-warning", "--nb-danger", "--nb-border", "--nb-shadow-color"],
    props: [
      {
        name: "KanbanBoard.columns",
        type: "KanbanColumn[]",
        defaultValue: "required",
        description: {
          en: "Columns ({ id, title, color?, cards: KanbanCard[] }).",
          vi: "Danh sách cột ({ id, title, color?, cards: KanbanCard[] }).",
        },
      },
      {
        name: "KanbanBoard.onMoveCard",
        type: "(cardId: string, fromId: string, toId: string) => void",
        defaultValue: "undefined",
        description: {
          en: "Called on drag-drop or clicking the card left/right arrow controls.",
          vi: "Gọi khi kéo thả thẻ hoặc bấm nút mũi tên chuyển cột.",
        },
      },
      {
        name: "KanbanBoard.allowAddCard / onAddCard",
        type: "boolean / (colId: string, title: string) => void",
        defaultValue: "false",
        description: {
          en: "Reveals an inline quick-create card form at the bottom of each column.",
          vi: "Hiện form thêm thẻ nhanh ở đáy mỗi cột.",
        },
      },
      {
        name: "DraggableFrame.title / bounds",
        type: 'string / "parent" | "none"',
        defaultValue: 'bounds="parent"',
        description: {
          en: "Clamps dragged panel coordinates inside its container bounds.",
          vi: "Giới hạn tọa độ kéo thả bên trong khung cha để không trôi mất.",
        },
      },
      {
        name: "DraggableFrame.showCoordinates / showReset",
        type: "boolean",
        defaultValue: "true / true",
        description: {
          en: "Displays live x, y pixel readout and a quick Reset position button.",
          vi: "Hiện tọa độ pixel x, y trực tiếp và nút đặt lại vị trí ban đầu.",
        },
      },
    ],
  },
];
