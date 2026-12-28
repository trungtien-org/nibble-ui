import * as React from "react";
import {
  ActivityFeed,
  Alert,
  AlertDescription,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertDialogBackdrop,
  AlertTitle,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Calendar,
  Checkbox,
  DataFlow,
  DataTable,
  DatePicker,
  DraggableFrame,
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuGroupLabel,
  DropdownMenuItem,
  DropdownMenuPopup,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  FileDropzone,
  FormField,
  KanbanBoard,
  NotificationCenter,
  NumberInput,
  Pagination,
  PasswordInput,
  PixelChart,
  Popover,
  PopoverClose,
  PopoverPopup,
  PopoverPortal,
  PopoverPositioner,
  PopoverTrigger,
  SearchInput,
  Sheet,
  SheetBackdrop,
  SheetBody,
  SheetClose,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPopup,
  SheetPortal,
  SheetTitle,
  SheetTrigger,
  Stepper,
  TagInput,
  type ActivityFeedItem,
  type AlertDialogTone,
  type AlertVariant,
  type DataFlowNode,
  type DataTableColumn,
  type DateRange,
  type KanbanColumn,
  type NotificationItem,
  type PixelChartPoint,
  type SheetSide,
  type UploadedFileItem,
} from "nibble-ui";
import { useI18n } from "../i18n";

export interface Phase4DemoResult {
  stage: React.ReactNode;
  controls: React.ReactNode;
  code: string;
}

function ControlSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (next: string) => void;
}) {
  return (
    <label className="inline-flex items-center gap-2 font-medium text-[var(--nb-fg)]">
      <span className="text-[var(--nb-muted)]">{label}:</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="nb-inset h-8 cursor-pointer px-2 text-xs font-bold"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}

interface SampleTaskRow {
  id: string;
  title: string;
  owner: string;
  priority: "high" | "medium" | "low";
  points: number;
  status: "done" | "active" | "queued";
}

function makeSampleRows(isVi: boolean): SampleTaskRow[] {
  return [
    { id: "NB-101", title: isVi ? "Bộ 113 Pixel Icons" : "113 Pixel Icons Pack", owner: "Minh", priority: "high", points: 8, status: "done" },
    { id: "NB-102", title: isVi ? "Lịch & DatePicker EN/VI" : "Calendar & DatePicker", owner: "Lan", priority: "high", points: 5, status: "done" },
    { id: "NB-103", title: isVi ? "DataFlow Pipeline Inspector" : "DataFlow Pipeline Inspector", owner: "Khoa", priority: "high", points: 8, status: "active" },
    { id: "NB-104", title: isVi ? "DataTable tự lấy row.id" : "DataTable Auto RowKey", owner: "Hùng", priority: "medium", points: 5, status: "done" },
    { id: "NB-105", title: isVi ? "FileDropzone kiểm tra MIME" : "FileDropzone Validation", owner: "Trang", priority: "medium", points: 3, status: "active" },
    { id: "NB-106", title: isVi ? "Kanban kéo thả & phím" : "Kanban Drag & Keyboard", owner: "Nam", priority: "low", points: 5, status: "queued" },
    { id: "NB-107", title: isVi ? "Notification Center chuông" : "Notification Bell Inbox", owner: "An", priority: "medium", points: 3, status: "done" },
  ];
}

function makeFlowNodes(isVi: boolean): DataFlowNode[] {
  return [
    {
      id: "ingest",
      label: isVi ? "Nhập Form" : "Form Input",
      role: "source",
      latencyMs: 12,
      description: isVi ? "Nhận JSON thô từ biểu mẫu người dùng." : "Captures raw user payload from the form.",
      transform: (input) => ({ ...(input as Record<string, unknown>), receivedAt: "2026-12-27T09:00:00Z" }),
    },
    {
      id: "validate",
      label: isVi ? "Kiểm tra" : "Validate",
      role: "schema",
      latencyMs: 28,
      description: isVi ? "Kiểm tra trường bắt buộc và gắn cờ hợp lệ." : "Checks required fields and stamps schema status.",
      transform: (input) => ({ ...(input as Record<string, unknown>), valid: true, checksPassed: 5 }),
    },
    {
      id: "enrich",
      label: isVi ? "Làm giàu" : "Enrich",
      role: "transform",
      latencyMs: 41,
      description: isVi ? "Tính điểm độ ưu tiên và sinh ID tác vụ." : "Calculates priority weight and generates route metadata.",
      transform: (input) => {
        const obj = (input as Record<string, unknown>) ?? {};
        return { ...obj, score: obj.priority === "high" ? 95 : 70, target: "registry/v4" };
      },
    },
    {
      id: "dispatch",
      label: isVi ? "Phân phối" : "Dispatch",
      role: "sink",
      latencyMs: 19,
      description: isVi ? "Ghi vào DataTable, Chart và NotificationCenter." : "Commits payload to DataTable, Chart, and Notifications.",
      transform: (input) => ({ ...(input as Record<string, unknown>), persisted: true, status: "SYNCED" }),
    },
  ];
}

function makeNotifications(isVi: boolean): NotificationItem[] {
  return [
    {
      id: "n1",
      title: isVi ? "Build thành công (113 items)" : "Registry build passed (113 items)",
      message: isVi ? "Đã xuất đầy đủ JSON & llms.txt." : "All JSON schemas and llms.txt generated.",
      timestamp: "2m",
      kind: "success",
      read: false,
    },
    {
      id: "n2",
      title: isVi ? "Phát hiện 3 tệp chờ tải" : "3 files queued in dropzone",
      message: isVi ? "avatar.png, spec.pdf, tokens.json" : "avatar.png, spec.pdf, tokens.json",
      timestamp: "11m",
      kind: "info",
      read: false,
    },
    {
      id: "n3",
      title: isVi ? "Độ trễ node Enrich hơi cao" : "Enrich node latency spike",
      message: isVi ? "Trung bình 41ms trên pipeline mẫu." : "Averaging 41ms on sample flow.",
      timestamp: "34m",
      kind: "warning",
      read: true,
    },
    {
      id: "n4",
      title: isVi ? "Không thể tải tệp quá 5 MB" : "File rejected (> 5 MB limit)",
      message: isVi ? "archive-raw.zip vượt giới hạn." : "archive-raw.zip exceeded limit.",
      timestamp: "1h",
      kind: "error",
      read: true,
    },
  ];
}

function makeKanbanColumns(isVi: boolean): KanbanColumn[] {
  return [
    {
      id: "todo",
      title: isVi ? "CẦN LÀM" : "TO DO",
      color: "var(--nb-info)",
      cards: [
        { id: "k1", title: isVi ? "Rà soát contrast RPG Dark" : "Audit RPG Dark contrast", tag: "A11Y", priority: "high" },
        { id: "k2", title: isVi ? "Thêm mẫu FormField" : "Add FormField recipe", tag: "DOCS", priority: "low" },
      ],
    },
    {
      id: "doing",
      title: isVi ? "ĐANG LÀM" : "IN PROGRESS",
      color: "var(--nb-warning)",
      cards: [
        { id: "k3", title: isVi ? "Showcase DataFlow sống" : "Live DataFlow showcase", tag: "WEB", priority: "high" },
      ],
    },
    {
      id: "done",
      title: isVi ? "HOÀN TẤT" : "DONE",
      color: "var(--nb-success)",
      cards: [
        { id: "k4", title: isVi ? "113 Icon SVG sắc nét" : "113 Crisp Pixel Icons", tag: "UI", priority: "medium" },
      ],
    },
  ];
}

function makeChartData(isVi: boolean): PixelChartPoint[] {
  return [
    { label: isVi ? "T2" : "Mon", value: 42, secondaryValue: 30, meta: "Sprint 4" },
    { label: isVi ? "T3" : "Tue", value: 68, secondaryValue: 45, meta: "Sprint 4" },
    { label: isVi ? "T4" : "Wed", value: 54, secondaryValue: 50, meta: "Sprint 4" },
    { label: isVi ? "T5" : "Thu", value: 89, secondaryValue: 61, meta: "Peak day" },
    { label: isVi ? "T6" : "Fri", value: 76, secondaryValue: 58, meta: "Sprint 4" },
    { label: isVi ? "T7" : "Sat", value: 94, secondaryValue: 70, meta: "Release" },
  ];
}

function makeFeedItems(isVi: boolean): ActivityFeedItem[] {
  return [
    { id: "a1", title: isVi ? "Đã xuất bản 113 registry JSON" : "Published 113 registry JSON items", description: "apps/web/public/r/registry.json", timestamp: "09:12", actor: "bot", kind: "success", meta: "v0.13" },
    { id: "a2", title: isVi ? "Chạy luồng kiểm tra dữ liệu" : "Executed validation pipeline", description: isVi ? "4/4 node phản hồi OK trong 100ms" : "4/4 nodes returned OK in 100ms", timestamp: "09:05", actor: "khoa", kind: "info", meta: "100ms" },
    { id: "a3", title: isVi ? "Phát hiện chunk JS gần 500 kB" : "Chunk nearing 500 kB limit", description: isVi ? "Đã tách riêng chunk icons." : "Split icons into a dedicated chunk.", timestamp: "08:50", actor: "lan", kind: "warning" },
    { id: "a4", title: isVi ? "Tệp ảnh vượt 5 MB bị từ chối" : "Oversized upload rejected", description: "banner-8k.png (7.4 MB)", timestamp: "08:22", actor: "trang", kind: "error" },
  ];
}

export function usePhase4Demo(name: string): Phase4DemoResult {
  const { locale } = useI18n();
  const isVi = locale === "vi";

  // Calendar & DatePicker
  const [calMode, setCalMode] = React.useState<"single" | "range">("single");
  const [calDate, setCalDate] = React.useState<Date | null>(() => new Date(2026, 11, 27));
  const [calRange, setCalRange] = React.useState<DateRange>({
    from: new Date(2026, 11, 20),
    to: new Date(2026, 11, 27),
  });
  const [pickerVal, setPickerVal] = React.useState<Date | null>(() => new Date(2026, 11, 27));
  const [pickerClearable, setPickerClearable] = React.useState(true);

  // FormField
  const [searchText, setSearchText] = React.useState("pixel");
  const [qty, setQty] = React.useState(3);
  const [fieldError, setFieldError] = React.useState(false);

  // TagInput
  const [tags, setTags] = React.useState<string[]>(["react", "pixel", "a11y"]);

  // Pagination
  const [page, setPage] = React.useState(3);
  const [compactPg, setCompactPg] = React.useState(false);

  // Sheet
  const [sheetSide, setSheetSide] = React.useState<SheetSide>("right");

  // Alert & AlertDialog
  const [alertVariant, setAlertVariant] = React.useState<AlertVariant>("info");
  const [alertBanner, setAlertBanner] = React.useState(false);
  const [alertKey, setAlertKey] = React.useState(0);
  const [dialogTone, setDialogTone] = React.useState<AlertDialogTone>("warning");

  // FileDropzone
  const [files, setFiles] = React.useState<UploadedFileItem[]>([]);

  // DataTable
  const [tableSelectable, setTableSelectable] = React.useState(true);
  const [lastRowInfo, setLastRowInfo] = React.useState<string | null>(null);

  // Timeline
  const [stepIdx, setStepIdx] = React.useState(1);
  const [stepOrient, setStepOrient] = React.useState<"horizontal" | "vertical">("horizontal");

  // Chart
  const [chartType, setChartType] = React.useState<"bar" | "line">("bar");

  // NotificationCenter
  const [notifInline, setNotifInline] = React.useState(true);
  const [notifications, setNotifications] = React.useState<NotificationItem[]>(() =>
    makeNotifications(isVi),
  );

  // KanbanBoard
  const [columns, setColumns] = React.useState<KanbanColumn[]>(() => makeKanbanColumns(isVi));

  const moveCard = (cardId: string, fromId: string, toId: string) => {
    setColumns((prev) => {
      let moved: KanbanColumn["cards"][number] | undefined;
      const without = prev.map((col) => {
        if (col.id !== fromId) return col;
        const found = col.cards.find((c) => c.id === cardId);
        if (found) moved = found;
        return { ...col, cards: col.cards.filter((c) => c.id !== cardId) };
      });
      if (!moved) return prev;
      return without.map((col) =>
        col.id === toId ? { ...col, cards: [...col.cards, moved!] } : col,
      );
    });
  };

  const addCard = (columnId: string, title: string) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId
          ? {
              ...col,
              cards: [...col.cards, { id: `k-${Date.now()}`, title, tag: "NEW", priority: "medium" }],
            }
          : col,
      ),
    );
  };

  const calendarEvents = React.useMemo(
    () => ({
      "2026-12-20": isVi ? "Khởi động Phase 4" : "Phase 4 kickoff",
      "2026-12-24": isVi ? "Đóng băng Icons" : "Icons freeze",
      "2026-12-27": isVi ? "Ngày phát hành" : "Release day",
    }),
    [isVi],
  );

  let result: Phase4DemoResult;

  switch (name) {
    case "calendar":
      result = {
        stage: (
          <div className="flex flex-col items-center gap-3">
            <Calendar
              mode={calMode}
              locale={locale}
              value={calMode === "single" ? calDate : undefined}
              onChange={setCalDate}
              rangeValue={calMode === "range" ? calRange : undefined}
              onRangeChange={setCalRange}
              events={calendarEvents}
            />
            <div className="font-mono text-[11px] text-[var(--nb-muted)]">
              {calMode === "single"
                ? `${isVi ? "Đã chọn" : "Selected"}: ${calDate ? calDate.toISOString().slice(0, 10) : "—"}`
                : `${calRange.from?.toISOString().slice(0, 10) ?? "—"} → ${calRange.to?.toISOString().slice(0, 10) ?? "—"}`}
            </div>
          </div>
        ),
        controls: (
          <ControlSelect
            label="mode"
            value={calMode}
            options={["single", "range"]}
            onChange={(v) => setCalMode(v as "single" | "range")}
          />
        ),
        code: `import { Calendar } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Calendar\n      mode="${calMode}"\n      locale="${locale}"\n      defaultValue="2026-12-27"\n      events={{ "2026-12-27": "Release day" }}\n    />\n  );\n}`,
      };
      break;

    case "date-picker":
      result = {
        stage: (
          <div className="w-full max-w-xs space-y-2">
            <DatePicker
              locale={locale}
              value={pickerVal}
              onChange={setPickerVal}
              clearable={pickerClearable}
              events={calendarEvents}
            />
            <p className="text-[11px] text-[var(--nb-muted)]">
              {isVi
                ? "Bấm vào ô để mở lịch EN/VI, chọn Hôm nay hoặc Xóa."
                : "Click to open the EN/VI calendar popover with Today & Clear shortcuts."}
            </p>
          </div>
        ),
        controls: (
          <Checkbox label="clearable" checked={pickerClearable} onCheckedChange={setPickerClearable} />
        ),
        code: `import { DatePicker } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <DatePicker\n      defaultValue="2026-12-27"\n      locale="${locale}"\n      clearable={${pickerClearable}}\n    />\n  );\n}`,
      };
      break;

    case "form-field":
      result = {
        stage: (
          <div className="grid w-full max-w-lg gap-4 sm:grid-cols-2">
            <FormField
              label={isVi ? "Mật khẩu" : "Password"}
              htmlFor="demo-pw"
              required
              error={fieldError ? (isVi ? "Mật khẩu tối thiểu 8 ký tự." : "Password must be at least 8 chars.") : undefined}
              description={isVi ? "Nhấn biểu tượng mắt để xem." : "Toggle visibility with the eye icon."}
            >
              <PasswordInput id="demo-pw" defaultValue="nibble-ui" error={fieldError} />
            </FormField>

            <FormField label={isVi ? "Tìm kiếm nhanh" : "Quick Search"} htmlFor="demo-search">
              <SearchInput
                id="demo-search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onClear={() => setSearchText("")}
              />
            </FormField>

            <FormField
              label={isVi ? "Số lượng" : "Quantity"}
              htmlFor="demo-qty"
              description={`${isVi ? "Giá trị hiện tại" : "Current"}: ${qty} (min 1, max 10)`}
            >
              <NumberInput id="demo-qty" value={qty} onValueChange={setQty} min={1} max={10} />
            </FormField>
          </div>
        ),
        controls: <Checkbox label="error" checked={fieldError} onCheckedChange={setFieldError} />,
        code: `import { FormField, PasswordInput, SearchInput, NumberInput } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <div className="grid gap-4 sm:grid-cols-2">\n      <FormField label="Password" htmlFor="pw" required>\n        <PasswordInput id="pw" />\n      </FormField>\n      <FormField label="Search" htmlFor="q">\n        <SearchInput id="q" />\n      </FormField>\n      <FormField label="Quantity" htmlFor="qty">\n        <NumberInput id="qty" defaultValue={3} min={1} max={10} />\n      </FormField>\n    </div>\n  );\n}`,
      };
      break;

    case "tag-input":
      result = {
        stage: (
          <div className="w-full max-w-md space-y-2">
            <TagInput
              value={tags}
              onChange={setTags}
              maxTags={6}
              placeholder={isVi ? "Gõ thẻ + Enter hoặc dấu phẩy..." : "Type tag + Enter or comma..."}
              suggestions={["typescript", "tailwind", "win98", "gameboy", "rpg"]}
            />
          </div>
        ),
        controls: null,
        code: `import { TagInput } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <TagInput\n      defaultValue={["react", "pixel"]}\n      maxTags={6}\n      suggestions={["typescript", "tailwind", "win98"]}\n    />\n  );\n}`,
      };
      break;

    case "popover":
      result = {
        stage: (
          <Popover>
            <PopoverTrigger render={<Button variant="outline" />}>
              {isVi ? "Mở Popover" : "Open Popover"}
            </PopoverTrigger>
            <PopoverPortal>
              <PopoverPositioner>
                <PopoverPopup className="w-64 space-y-2.5">
                  <div className="nb-font-display text-sm font-bold">
                    {isVi ? "Thông số vật phẩm" : "Item Metadata"}
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--nb-muted)]">
                    {isVi
                      ? "Popover neo chính xác theo nút mở và giữ nguyên khung pixel ở mọi theme."
                      : "Anchored to its trigger and automatically themed across all 5 pixel eras."}
                  </p>
                  <div className="flex justify-end">
                    <PopoverClose render={<Button size="sm" />}>
                      {isVi ? "Đóng" : "Done"}
                    </PopoverClose>
                  </div>
                </PopoverPopup>
              </PopoverPositioner>
            </PopoverPortal>
          </Popover>
        ),
        controls: null,
        code: `import { Popover, PopoverTrigger, PopoverPortal, PopoverPositioner, PopoverPopup, PopoverClose, Button } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Popover>\n      <PopoverTrigger render={<Button />}>Open Popover</PopoverTrigger>\n      <PopoverPortal>\n        <PopoverPositioner>\n          <PopoverPopup>\n            <p>Anchored pixel content.</p>\n            <PopoverClose render={<Button size="sm" />}>Done</PopoverClose>\n          </PopoverPopup>\n        </PopoverPositioner>\n      </PopoverPortal>\n    </Popover>\n  );\n}`,
      };
      break;

    case "dropdown-menu":
      result = {
        stage: (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button />}>
              {isVi ? "Thao tác ▾" : "Actions ▾"}
            </DropdownMenuTrigger>
            <DropdownMenuPortal>
              <DropdownMenuPositioner>
                <DropdownMenuPopup>
                  <DropdownMenuGroup>
                    <DropdownMenuGroupLabel>
                      {isVi ? "Tác vụ" : "Task"}
                    </DropdownMenuGroupLabel>
                    <DropdownMenuItem>{isVi ? "Chỉnh sửa" : "Edit task"}</DropdownMenuItem>
                    <DropdownMenuItem>{isVi ? "Nhân bản" : "Duplicate"}</DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem destructive>
                    {isVi ? "Xóa tác vụ" : "Delete task"}
                  </DropdownMenuItem>
                </DropdownMenuPopup>
              </DropdownMenuPositioner>
            </DropdownMenuPortal>
          </DropdownMenu>
        ),
        controls: null,
        code: `import { DropdownMenu, DropdownMenuTrigger, DropdownMenuPortal, DropdownMenuPositioner, DropdownMenuPopup, DropdownMenuItem, DropdownMenuSeparator, Button } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <DropdownMenu>\n      <DropdownMenuTrigger render={<Button />}>Actions ▾</DropdownMenuTrigger>\n      <DropdownMenuPortal>\n        <DropdownMenuPositioner>\n          <DropdownMenuPopup>\n            <DropdownMenuItem>Edit task</DropdownMenuItem>\n            <DropdownMenuSeparator />\n            <DropdownMenuItem destructive>Delete</DropdownMenuItem>\n          </DropdownMenuPopup>\n        </DropdownMenuPositioner>\n      </DropdownMenuPortal>\n    </DropdownMenu>\n  );\n}`,
      };
      break;

    case "pagination":
      result = {
        stage: (
          <div className="flex flex-col items-center gap-3">
            <Pagination
              page={page}
              totalPages={12}
              onPageChange={setPage}
              compact={compactPg}
            />
            <span className="font-mono text-[11px] text-[var(--nb-muted)]">
              page={page} / 12
            </span>
          </div>
        ),
        controls: <Checkbox label="compact" checked={compactPg} onCheckedChange={setCompactPg} />,
        code: `import { Pagination } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Pagination\n      page={${page}}\n      totalPages={12}\n      compact={${compactPg}}\n      onPageChange={(p) => console.log(p)}\n    />\n  );\n}`,
      };
      break;

    case "breadcrumb":
      result = {
        stage: (
          <div className="nb-surface px-4 py-3">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="#home">{isVi ? "Trang chủ" : "Home"}</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="#docs">{isVi ? "Tài liệu" : "Docs"}</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        ),
        controls: null,
        code: `import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Breadcrumb>\n      <BreadcrumbList>\n        <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>\n        <BreadcrumbSeparator />\n        <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>\n      </BreadcrumbList>\n    </Breadcrumb>\n  );\n}`,
      };
      break;

    case "sheet":
      result = {
        stage: (
          <Sheet>
            <SheetTrigger render={<Button />}>
              {isVi ? `Mở Sheet (${sheetSide})` : `Open Sheet (${sheetSide})`}
            </SheetTrigger>
            <SheetPortal>
              <SheetBackdrop />
              <SheetPopup side={sheetSide}>
                <SheetHeader closeLabel={isVi ? "Đóng" : "Close"}>
                  <SheetTitle>{isVi ? "Bộ lọc nâng cao" : "Filter Drawer"}</SheetTitle>
                  <SheetDescription>
                    {isVi
                      ? "Panel trượt gọn gàng cho mobile & desktop."
                      : "Slide-in pixel panel for filters, details, and mobile nav."}
                  </SheetDescription>
                </SheetHeader>
                <SheetBody className="space-y-3 text-sm">
                  <p>{isVi ? "Chọn chủ đề hoặc trạng thái tác vụ tại đây." : "Configure filters or inspect record details here."}</p>
                  <Badge variant="accent">side="{sheetSide}"</Badge>
                </SheetBody>
                <SheetFooter>
                  <SheetClose render={<Button variant="outline" size="sm" />}>
                    {isVi ? "Đóng" : "Close"}
                  </SheetClose>
                  <SheetClose render={<Button size="sm" />}>
                    {isVi ? "Áp dụng" : "Apply"}
                  </SheetClose>
                </SheetFooter>
              </SheetPopup>
            </SheetPortal>
          </Sheet>
        ),
        controls: (
          <ControlSelect
            label="side"
            value={sheetSide}
            options={["left", "right", "bottom"]}
            onChange={(v) => setSheetSide(v as SheetSide)}
          />
        ),
        code: `import { Sheet, SheetTrigger, SheetPortal, SheetBackdrop, SheetPopup, SheetHeader, SheetTitle, SheetBody, SheetFooter, SheetClose, Button } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Sheet>\n      <SheetTrigger render={<Button />}>Open Sheet</SheetTrigger>\n      <SheetPortal>\n        <SheetBackdrop />\n        <SheetPopup side="${sheetSide}">\n          <SheetHeader><SheetTitle>Filter Drawer</SheetTitle></SheetHeader>\n          <SheetBody>Filters go here.</SheetBody>\n          <SheetFooter>\n            <SheetClose render={<Button size="sm" />}>Apply</SheetClose>\n          </SheetFooter>\n        </SheetPopup>\n      </SheetPortal>\n    </Sheet>\n  );\n}`,
      };
      break;

    case "alert":
      result = {
        stage: (
          <div className="w-full max-w-lg space-y-3">
            <Alert
              key={alertKey}
              variant={alertVariant}
              banner={alertBanner}
              dismissible
              onDismiss={() => {}}
              action={
                <Button size="sm" variant="outline" onClick={() => setAlertKey((k) => k + 1)}>
                  {isVi ? "Xem" : "Inspect"}
                </Button>
              }
            >
              <AlertTitle>
                {alertVariant.toUpperCase()} —{" "}
                {isVi ? "Đồng bộ dữ liệu hoàn tất" : "System Status Update"}
              </AlertTitle>
              <AlertDescription>
                {isVi
                  ? "Khung thông báo pixel hỗ trợ 5 sắc thái, nút hành động và chế độ banner."
                  : "Inline pixel alerts and full-width banners with 5 semantic tones."}
              </AlertDescription>
            </Alert>
            <div className="flex justify-end">
              <Button size="sm" variant="ghost" onClick={() => setAlertKey((k) => k + 1)}>
                {isVi ? "Hiện lại" : "Restore"}
              </Button>
            </div>
          </div>
        ),
        controls: (
          <>
            <ControlSelect
              label="variant"
              value={alertVariant}
              options={["info", "success", "warning", "danger", "neutral"]}
              onChange={(v) => {
                setAlertVariant(v as AlertVariant);
                setAlertKey((k) => k + 1);
              }}
            />
            <Checkbox label="banner" checked={alertBanner} onCheckedChange={setAlertBanner} />
          </>
        ),
        code: `import { Alert, AlertTitle, AlertDescription } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Alert variant="${alertVariant}"${alertBanner ? " banner" : ""} dismissible>\n      <AlertTitle>System Status Update</AlertTitle>\n      <AlertDescription>All 113 registry items are up to date.</AlertDescription>\n    </Alert>\n  );\n}`,
      };
      break;

    case "alert-dialog":
      result = {
        stage: (
          <AlertDialog>
            <AlertDialogTrigger render={<Button variant={dialogTone === "danger" ? "danger" : "primary"} />}>
              {isVi ? `Mở AlertDialog (${dialogTone})` : `Open AlertDialog (${dialogTone})`}
            </AlertDialogTrigger>
            <AlertDialogPortal>
              <AlertDialogBackdrop />
              <AlertDialogPopup tone={dialogTone}>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    {isVi ? "Xác nhận thao tác?" : "Confirm Action?"}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {isVi
                      ? "Hộp thoại popup hỗ trợ 4 sắc thái cùng âm thanh 8-bit tự động."
                      : "Accessible confirmation modal supporting 4 semantic tones and SFX."}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="p-4 text-xs leading-relaxed text-[var(--nb-muted)]">
                  {isVi
                    ? "Nhấn Cancel để hủy bỏ hoặc Confirm để tiếp tục thực thi."
                    : "Press Cancel to abort or Confirm to proceed with this action."}
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel>{isVi ? "Hủy" : "Cancel"}</AlertDialogCancel>
                  <AlertDialogAction>{isVi ? "Xác nhận" : "Confirm"}</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogPopup>
            </AlertDialogPortal>
          </AlertDialog>
        ),
        controls: (
          <ControlSelect
            label="tone"
            value={dialogTone}
            options={["info", "success", "warning", "danger"]}
            onChange={(v) => setDialogTone(v as AlertDialogTone)}
          />
        ),
        code: `import { AlertDialog, AlertDialogTrigger, AlertDialogPortal, AlertDialogBackdrop, AlertDialogPopup, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction, Button } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <AlertDialog>\n      <AlertDialogTrigger render={<Button />}>Confirm Action</AlertDialogTrigger>\n      <AlertDialogPortal>\n        <AlertDialogBackdrop />\n        <AlertDialogPopup tone="${dialogTone}">\n          <AlertDialogHeader>\n            <AlertDialogTitle>Are you sure?</AlertDialogTitle>\n            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>\n          </AlertDialogHeader>\n          <AlertDialogFooter>\n            <AlertDialogCancel>Cancel</AlertDialogCancel>\n            <AlertDialogAction>Confirm</AlertDialogAction>\n          </AlertDialogFooter>\n        </AlertDialogPopup>\n      </AlertDialogPortal>\n    </AlertDialog>\n  );\n}`,
      };
      break;

    case "file-dropzone":
      result = {
        stage: (
          <div className="w-full max-w-lg">
            <FileDropzone
              files={files}
              onFilesChange={setFiles}
              accept="image/*,.pdf,.json,.txt,.md"
              maxFiles={4}
              label={isVi ? "Kéo thả tệp vào đây hoặc bấm để chọn" : "Drop files here or click to browse"}
              hint={isVi ? "Hỗ trợ ảnh, PDF, JSON, TXT, MD · tối đa 5 MB" : "Images, PDF, JSON, TXT, MD · max 5 MB"}
              browseLabel={isVi ? "Chọn tệp" : "Browse files"}
              removeLabel={isVi ? "Xóa" : "Remove"}
            />
          </div>
        ),
        controls: null,
        code: `import { FileDropzone } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <FileDropzone\n      accept="image/*,.pdf,.json"\n      maxFiles={4}\n      onFilesChange={(files) => console.log(files)}\n    />\n  );\n}`,
      };
      break;

    case "data-table": {
      const cols: DataTableColumn<SampleTaskRow>[] = [
        { key: "id", header: "ID", sortable: true },
        { key: "title", header: isVi ? "Tác vụ" : "Task", sortable: true },
        { key: "owner", header: isVi ? "Phụ trách" : "Owner", sortable: true },
        { key: "points", header: "PTS", sortable: true, align: "right" },
        {
          key: "status",
          header: isVi ? "Trạng thái" : "Status",
          render: (row) => (
            <Badge
              variant={
                row.status === "done"
                  ? "success"
                  : row.status === "active"
                    ? "accent"
                    : "outline"
              }
            >
              {row.status.toUpperCase()}
            </Badge>
          ),
        },
      ];
      result = {
        stage: (
          <div className="w-full space-y-2">
            <DataTable
              title={isVi ? "DANH SÁCH PHASE 4" : "PHASE 4 TASKS"}
              data={makeSampleRows(isVi)}
              columns={cols}
              pageSize={4}
              selectable={tableSelectable}
              onRowClick={(row) => setLastRowInfo(`${row.id}: ${row.title}`)}
              bulkActions={(rows) => (
                <Badge variant="accent">
                  {rows.length} {isVi ? "đã chọn" : "selected"}
                </Badge>
              )}
            />
            {lastRowInfo && (
              <div className="text-[11px] text-[var(--nb-muted)]">
                {isVi ? "Vừa bấm hàng:" : "Last clicked:"} <strong>{lastRowInfo}</strong>
              </div>
            )}
          </div>
        ),
        controls: (
          <Checkbox label="selectable" checked={tableSelectable} onCheckedChange={setTableSelectable} />
        ),
        code: `import { DataTable } from "nibble-ui";\n\n// rowKey is optional — automatically reads row.id!\nexport function Demo() {\n  return (\n    <DataTable\n      title="Tasks"\n      data={rows}\n      columns={columns}\n      pageSize={4}\n      selectable={${tableSelectable}}\n    />\n  );\n}`,
      };
      break;
    }

    case "data-flow":
      result = {
        stage: (
          <div className="w-full">
            <DataFlow
              title={isVi ? "LUỒNG XỬ LÝ TÁC VỤ" : "TASK PIPELINE"}
              initialPayload={{ task: "Ship Nibble UI v4", priority: "high", tags: ["ui", "icons"] }}
              nodes={makeFlowNodes(isVi)}
            />
          </div>
        ),
        controls: null,
        code: `import { DataFlow } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <DataFlow\n      title="TASK PIPELINE"\n      initialPayload={{ task: "Ship v4", priority: "high" }}\n      nodes={[\n        { id: "in", label: "Input", transform: (d) => ({ ...d, received: true }) },\n        { id: "val", label: "Validate", transform: (d) => ({ ...d, valid: true }) },\n        { id: "out", label: "Dispatch" },\n      ]}\n    />\n  );\n}`,
      };
      break;

    case "timeline":
      result = {
        stage: (
          <div className="w-full space-y-4">
            <Stepper
              orientation={stepOrient}
              activeStep={stepIdx}
              onStepChange={setStepIdx}
              steps={[
                { id: "s1", title: isVi ? "Thiết kế" : "Design", description: isVi ? "Token & 5 eras" : "Tokens & 5 eras" },
                { id: "s2", title: isVi ? "Phát triển" : "Build", description: isVi ? "32 UI + 14 Blocks" : "32 UI + 14 Blocks" },
                { id: "s3", title: isVi ? "Kiểm thử" : "QA", description: isVi ? "Vitest + Playwright" : "Vitest + Playwright" },
                { id: "s4", title: isVi ? "Phát hành" : "Ship", description: "Registry JSON" },
              ]}
            />
            <ActivityFeed
              title={isVi ? "NHẬT KÝ HOẠT ĐỘNG" : "ACTIVITY FEED"}
              items={makeFeedItems(isVi)}
              maxVisible={3}
            />
          </div>
        ),
        controls: (
          <ControlSelect
            label="orientation"
            value={stepOrient}
            options={["horizontal", "vertical"]}
            onChange={(v) => setStepOrient(v as "horizontal" | "vertical")}
          />
        ),
        code: `import { Stepper, ActivityFeed } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <div className="space-y-4">\n      <Stepper orientation="${stepOrient}" activeStep={${stepIdx}} steps={steps} />\n      <ActivityFeed title="Activity" items={items} maxVisible={3} />\n    </div>\n  );\n}`,
      };
      break;

    case "pixel-chart":
      result = {
        stage: (
          <div className="w-full">
            <PixelChart
              title={isVi ? "TỐC ĐỘ HOÀN THÀNH TUẦN" : "WEEKLY THROUGHPUT"}
              subtitle={isVi ? "So sánh tuần này và tuần trước" : "Current sprint vs previous"}
              type={chartType}
              data={makeChartData(isVi)}
              unit=" pts"
            />
          </div>
        ),
        controls: (
          <ControlSelect
            label="type"
            value={chartType}
            options={["bar", "line"]}
            onChange={(v) => setChartType(v as "bar" | "line")}
          />
        ),
        code: `import { PixelChart } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelChart\n      title="Weekly Throughput"\n      type="${chartType}"\n      unit=" pts"\n      data={[\n        { label: "Mon", value: 42, secondaryValue: 30 },\n        { label: "Tue", value: 68, secondaryValue: 45 },\n      ]}\n    />\n  );\n}`,
      };
      break;

    case "notification-center":
      result = {
        stage: (
          <div className={`flex w-full ${notifInline ? "max-w-lg" : "justify-end pr-4"}`}>
            <NotificationCenter
              inline={notifInline}
              title={isVi ? "Thông báo" : "Notifications"}
              allLabel={isVi ? "Tất cả" : "All"}
              unreadLabel={isVi ? "Chưa đọc" : "Unread"}
              markAllReadLabel={isVi ? "Đọc hết" : "Mark all read"}
              clearAllLabel={isVi ? "Xóa hết" : "Clear all"}
              markReadLabel={isVi ? "Đã đọc" : "Mark read"}
              notifications={notifications}
              onMarkRead={(id) =>
                setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
              }
              onMarkAllRead={() =>
                setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
              }
              onDismiss={(id) => setNotifications((prev) => prev.filter((n) => n.id !== id))}
              onClearAll={() => setNotifications([])}
            />
          </div>
        ),
        controls: (
          <>
            <Checkbox label="inline" checked={notifInline} onCheckedChange={setNotifInline} />
            <Button size="sm" variant="outline" onClick={() => setNotifications(makeNotifications(isVi))}>
              {isVi ? "Nạp lại mẫu" : "Restore"}
            </Button>
          </>
        ),
        code: `import { NotificationCenter } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <NotificationCenter\n      inline={${notifInline}}\n      notifications={items}\n      onMarkRead={(id) => markRead(id)}\n      onMarkAllRead={markAllRead}\n      onDismiss={(id) => dismiss(id)}\n    />\n  );\n}`,
      };
      break;

    case "kanban-board":
      result = {
        stage: (
          <div className="w-full space-y-5">
            <KanbanBoard
              columns={columns}
              onMoveCard={moveCard}
              allowAddCard
              onAddCard={addCard}
              addButtonLabel={isVi ? "Thêm thẻ" : "Add card"}
              addCardPlaceholder={isVi ? "Nhập tên tác vụ..." : "New task title..."}
              emptyColumnText={isVi ? "Kéo thẻ vào đây" : "Drop a card here"}
            />
            <div className="nb-inset relative h-44 w-full overflow-hidden bg-[var(--nb-surface-alt)]">
              <DraggableFrame
                title={isVi ? "Ghi chú nổi" : "Floating Note"}
                initialPosition={{ x: 16, y: 16 }}
                className="w-60 max-w-[calc(100%-1rem)]"
              >
                <p className="text-xs leading-relaxed text-[var(--nb-muted)]">
                  {isVi
                    ? "Kéo thanh tiêu đề để di chuyển tự do trong khung này."
                    : "Drag the titlebar to move freely inside parent bounds."}
                </p>
              </DraggableFrame>
            </div>
          </div>
        ),
        controls: null,
        code: `import { KanbanBoard, DraggableFrame } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <KanbanBoard\n      columns={columns}\n      onMoveCard={(cardId, from, to) => moveCard(cardId, from, to)}\n      allowAddCard\n      onAddCard={(colId, title) => addCard(colId, title)}\n    />\n  );\n}`,
      };
      break;

    default:
      result = {
        stage: <div className="text-sm text-[var(--nb-muted)]">Demo unavailable</div>,
        controls: null,
        code: "",
      };
  }

  return result;
}
