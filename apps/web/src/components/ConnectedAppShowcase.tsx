import * as React from "react";
import {
  Alert,
  AlertDescription,
  AlertDialog,
  AlertDialogAction,
  AlertDialogBackdrop,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DataFlow,
  DataTable,
  DatePicker,
  DraggableFrame,
  FileDropzone,
  FormField,
  Input,
  KanbanBoard,
  NotificationCenter,
  PixelChart,
  SendIcon,
  SimpleSelect,
  TagInput,
  type DataFlowNode,
  type DataTableColumn,
  type KanbanColumn,
  type NotificationItem,
  type PixelChartPoint,
  type UploadedFileItem,
  useNibble,
} from "nibble-ui";
import { useI18n } from "../i18n";
import { Link } from "../lib/router";

interface DispatchRecord {
  id: string;
  title: string;
  dueDate: string;
  priority: "high" | "medium" | "low";
  tags: string[];
  filesCount: number;
  status: "SYNCED" | "QUEUED";
}

function makeInitialRecords(isVi: boolean): DispatchRecord[] {
  return [
    {
      id: "NB-201",
      title: isVi ? "Hoàn thiện 113 Pixel Icons" : "Ship 113 Pixel Icons",
      dueDate: "2026-12-27",
      priority: "high",
      tags: ["icons", "ui"],
      filesCount: 2,
      status: "SYNCED",
    },
    {
      id: "NB-202",
      title: isVi ? "Tích hợp DatePicker EN/VI" : "Wire EN/VI DatePicker",
      dueDate: "2026-12-28",
      priority: "medium",
      tags: ["forms", "i18n"],
      filesCount: 1,
      status: "SYNCED",
    },
    {
      id: "NB-203",
      title: isVi ? "Kiểm tra responsive 360px" : "Verify 360px Responsive",
      dueDate: "2026-12-29",
      priority: "high",
      tags: ["qa", "mobile"],
      filesCount: 3,
      status: "QUEUED",
    },
  ];
}

function makeInitialChart(isVi: boolean): PixelChartPoint[] {
  return [
    { label: isVi ? "T2" : "Mon", value: 4, secondaryValue: 3 },
    { label: isVi ? "T3" : "Tue", value: 7, secondaryValue: 5 },
    { label: isVi ? "T4" : "Wed", value: 5, secondaryValue: 4 },
    { label: isVi ? "T5" : "Thu", value: 9, secondaryValue: 6 },
    { label: isVi ? "T6" : "Fri", value: 6, secondaryValue: 5 },
  ];
}

function makeInitialNotifs(isVi: boolean): NotificationItem[] {
  return [
    {
      id: "init-1",
      title: isVi ? "Pipeline sẵn sàng" : "Pipeline ready",
      message: isVi ? "Gửi tác vụ để xem dữ liệu chảy qua 4 bước." : "Submit a task to watch all 4 stages update live.",
      timestamp: "now",
      kind: "info",
      read: false,
    },
    {
      id: "init-2",
      title: isVi ? "Registry đồng bộ 103 items" : "103 registry items synced",
      message: "/r/registry.json · /llms.txt",
      timestamp: "3m",
      kind: "success",
      read: true,
    },
  ];
}

function makeInitialBoard(isVi: boolean): KanbanColumn[] {
  return [
    {
      id: "backlog",
      title: isVi ? "HÀNG ĐỢI" : "QUEUE",
      color: "var(--nb-info)",
      cards: [
        { id: "b1", title: isVi ? "Tối ưu chunk Vite" : "Audit Vite chunks", tag: "PERF", priority: "medium" },
      ],
    },
    {
      id: "active",
      title: isVi ? "ĐANG CHẠY" : "RUNNING",
      color: "var(--nb-warning)",
      cards: [
        { id: "b2", title: isVi ? "Chạy Visual QA 8 ảnh" : "Capture 8 QA shots", tag: "QA", priority: "high" },
      ],
    },
    {
      id: "done",
      title: isVi ? "XONG" : "DONE",
      color: "var(--nb-success)",
      cards: [
        { id: "b3", title: isVi ? "API gọn nhẹ Phase 4" : "Phase 4 DX APIs", tag: "DX", priority: "low" },
      ],
    },
  ];
}

export function ConnectedAppShowcase() {
  const { locale, t } = useI18n();
  const { playSound } = useNibble();
  const isVi = locale === "vi";

  // Form state
  const [taskTitle, setTaskTitle] = React.useState(
    isVi ? "Xuất bản bản v0.6" : "Launch v0.6 Showcase",
  );
  const [dueDate, setDueDate] = React.useState<Date | null>(() => new Date(2026, 11, 30));
  const [priority, setPriority] = React.useState<string>("high");
  const [tags, setTags] = React.useState<string[]>(["release", "pixel"]);
  const [files, setFiles] = React.useState<UploadedFileItem[]>([]);
  const [formError, setFormError] = React.useState<string | null>(null);

  // Connected state updated after DataFlow runs
  const [records, setRecords] = React.useState<DispatchRecord[]>(() => makeInitialRecords(isVi));
  const [chartData, setChartData] = React.useState<PixelChartPoint[]>(() => makeInitialChart(isVi));
  const [notifications, setNotifications] = React.useState<NotificationItem[]>(() =>
    makeInitialNotifs(isVi),
  );
  const [columns, setColumns] = React.useState<KanbanColumn[]>(() => makeInitialBoard(isVi));
  const [flowPayload, setFlowPayload] = React.useState<Record<string, unknown>>({
    title: isVi ? "Xuất bản bản v0.6" : "Launch v0.6 Showcase",
    dueDate: "2026-12-30",
    priority: "high",
    tags: ["release", "pixel"],
    files: 0,
  });
  const [flowTriggerKey, setFlowTriggerKey] = React.useState(0);
  const [bannerText, setBannerText] = React.useState<string | null>(null);
  const pendingRef = React.useRef<DispatchRecord | null>(null);

  const flowNodes = React.useMemo<DataFlowNode[]>(
    () => [
      {
        id: "input",
        label: isVi ? "Nhập Form" : "Form Input",
        role: "source",
        latencyMs: 11,
        inputPayload: flowPayload,
        transform: (data) => ({ ...(data as Record<string, unknown>), received: true }),
      },
      {
        id: "validate",
        label: isVi ? "Kiểm tra" : "Validate",
        role: "schema",
        latencyMs: 22,
        transform: (data) => ({ ...(data as Record<string, unknown>), valid: true }),
      },
      {
        id: "enrich",
        label: isVi ? "Enrich" : "Enrich",
        role: "transform",
        latencyMs: 36,
        transform: (data) => {
          const obj = (data as Record<string, unknown>) ?? {};
          return {
            ...obj,
            weight: obj.priority === "high" ? 3 : obj.priority === "medium" ? 2 : 1,
          };
        },
      },
      {
        id: "dispatch",
        label: isVi ? "Đồng bộ" : "Dispatch",
        role: "sink",
        latencyMs: 16,
        transform: (data) => ({ ...(data as Record<string, unknown>), synced: true }),
      },
    ],
    [isVi, flowPayload],
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanTitle = taskTitle.trim();
    if (!cleanTitle) {
      setFormError(isVi ? "Vui lòng nhập tiêu đề tác vụ." : "Please enter a task title.");
      playSound("error");
      return;
    }
    setFormError(null);
    const isoDue = dueDate
      ? `${dueDate.getFullYear()}-${String(dueDate.getMonth() + 1).padStart(2, "0")}-${String(dueDate.getDate()).padStart(2, "0")}`
      : "2026-12-30";
    const nextPriority = (["high", "medium", "low"].includes(priority)
      ? priority
      : "medium") as DispatchRecord["priority"];
    const nextRecord: DispatchRecord = {
      id: `NB-${204 + records.length - 3}`,
      title: cleanTitle,
      dueDate: isoDue,
      priority: nextPriority,
      tags: tags.length > 0 ? tags : ["task"],
      filesCount: files.length,
      status: "SYNCED",
    };
    pendingRef.current = nextRecord;
    setFlowPayload({
      id: nextRecord.id,
      title: nextRecord.title,
      dueDate: nextRecord.dueDate,
      priority: nextRecord.priority,
      tags: nextRecord.tags,
      files: nextRecord.filesCount,
    });
    setFlowTriggerKey((k) => k + 1);
    playSound("confirm");
  };

  const handleFlowComplete = React.useCallback(
    (result: { status: "success" | "error" }) => {
      const record = pendingRef.current;
      if (!record || result.status !== "success") return;
      pendingRef.current = null;
      setRecords((prev) => [record, ...prev]);
      setChartData((prev) =>
        prev.map((pt, idx) =>
          idx === prev.length - 1 ? { ...pt, value: pt.value + 2 } : pt,
        ),
      );
      setNotifications((prev) => [
        {
          id: `n-${Date.now()}`,
          title: `${record.id}: ${record.title}`,
          message: isVi
            ? `Ưu tiên ${record.priority.toUpperCase()} · hạn ${record.dueDate} · ${record.filesCount} tệp`
            : `Priority ${record.priority.toUpperCase()} · due ${record.dueDate} · ${record.filesCount} files`,
          timestamp: "now",
          kind: "success",
          read: false,
        },
        ...prev,
      ]);
      setColumns((prev) =>
        prev.map((col) =>
          col.id === "active"
            ? {
                ...col,
                cards: [
                  {
                    id: `kc-${Date.now()}`,
                    title: record.title,
                    tag: record.tags[0]?.toUpperCase() ?? "NEW",
                    priority: record.priority,
                  },
                  ...col.cards,
                ],
              }
            : col,
        ),
      );
      setBannerText(`${record.id} — ${t.home.realAppSubmittedToast}`);
    },
    [isVi, t.home.realAppSubmittedToast],
  );

  const handleResetDemo = () => {
    setRecords(makeInitialRecords(isVi));
    setChartData(makeInitialChart(isVi));
    setNotifications(makeInitialNotifs(isVi));
    setColumns(makeInitialBoard(isVi));
    setFiles([]);
    setBannerText(null);
    playSound("toggle");
  };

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

  const tableColumns = React.useMemo<DataTableColumn<DispatchRecord>[]>(
    () => [
      { key: "id", header: "ID", sortable: true },
      { key: "title", header: isVi ? "Tác vụ" : "Task", sortable: true },
      { key: "dueDate", header: isVi ? "Hạn" : "Due", sortable: true },
      {
        key: "priority",
        header: isVi ? "Ưu tiên" : "Priority",
        render: (row) => (
          <Badge
            variant={
              row.priority === "high"
                ? "danger"
                : row.priority === "medium"
                  ? "warning"
                  : "outline"
            }
          >
            {row.priority.toUpperCase()}
          </Badge>
        ),
      },
      {
        key: "status",
        header: isVi ? "Trạng thái" : "Status",
        render: (row) => (
          <Badge variant={row.status === "SYNCED" ? "success" : "accent"}>
            {row.status}
          </Badge>
        ),
      },
    ],
    [isVi],
  );

  return (
    <div id="bento-realapp" className="space-y-5 scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--nb-border)]/30 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">09–14 · NEW</Badge>
          <h3 className="nb-font-display text-lg font-bold tracking-wide uppercase">
            {t.home.bentoGroupRealApp}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <NotificationCenter
            title={isVi ? "Thông báo" : "Notifications"}
            allLabel={isVi ? "Tất cả" : "All"}
            unreadLabel={isVi ? "Chưa đọc" : "Unread"}
            markAllReadLabel={isVi ? "Đọc hết" : "Read all"}
            clearAllLabel={isVi ? "Xóa" : "Clear"}
            markReadLabel={isVi ? "Đã đọc" : "Read"}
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
          <AlertDialog>
            <AlertDialogTrigger render={<Button size="sm" variant="outline" />}>
              {t.home.realAppReset}
            </AlertDialogTrigger>
            <AlertDialogPortal>
              <AlertDialogBackdrop />
              <AlertDialogPopup tone="warning">
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    {isVi ? "Khôi phục dữ liệu mẫu?" : "Reset Sample State?"}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {isVi
                      ? "Đưa bảng, biểu đồ, chuông thông báo và Kanban về trạng thái ban đầu."
                      : "Restores the table, chart, notifications, and Kanban board to defaults."}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{isVi ? "Hủy" : "Cancel"}</AlertDialogCancel>
                  <AlertDialogAction onClick={handleResetDemo}>
                    {isVi ? "Khôi phục" : "Reset"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogPopup>
            </AlertDialogPortal>
          </AlertDialog>
        </div>
      </div>

      {bannerText && (
        <Alert
          variant="success"
          dismissible
          onDismiss={() => setBannerText(null)}
        >
          <AlertTitle>{bannerText}</AlertTitle>
          <AlertDescription>
            {isVi
              ? "Dữ liệu đã được đẩy vào DataTable, PixelChart, NotificationCenter và KanbanBoard."
              : "DataTable, PixelChart, NotificationCenter, and KanbanBoard have been updated."}
          </AlertDescription>
        </Alert>
      )}

      {/* Top row: Connected Form + DataFlow */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card variant="elevated" className="min-w-0 lg:col-span-5">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>{t.home.realAppFormTitle}</CardTitle>
              <Badge variant="outline">LIVE</Badge>
            </div>
            <CardDescription>{t.home.realAppSubtitle}</CardDescription>
          </CardHeader>
          <CardContent className="pb-5">
            <form onSubmit={handleSubmit} className="space-y-3">
              <FormField
                label={isVi ? "Tiêu đề tác vụ" : "Task Title"}
                htmlFor="realapp-title"
                required
                error={formError ?? undefined}
              >
                <Input
                  id="realapp-title"
                  size="sm"
                  clearable
                  value={taskTitle}
                  error={Boolean(formError)}
                  onChange={(e) => {
                    setTaskTitle(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  onClear={() => setTaskTitle("")}
                  placeholder={isVi ? "Nhập tên tác vụ..." : "Enter task name..."}
                />
              </FormField>

              <div className="grid gap-3 sm:grid-cols-2">
                <FormField label={isVi ? "Hạn hoàn thành" : "Due Date"} htmlFor="realapp-date">
                  <DatePicker
                    id="realapp-date"
                    locale={locale}
                    value={dueDate}
                    onChange={setDueDate}
                    clearable
                  />
                </FormField>

                <FormField label={isVi ? "Độ ưu tiên" : "Priority"} htmlFor="realapp-priority">
                  <SimpleSelect
                    id="realapp-priority"
                    value={priority}
                    onValueChange={(v) => setPriority(v ?? "medium")}
                    options={[
                      { value: "high", label: isVi ? "Cao (High)" : "High" },
                      { value: "medium", label: isVi ? "Vừa (Medium)" : "Medium" },
                      { value: "low", label: isVi ? "Thấp (Low)" : "Low" },
                    ]}
                  />
                </FormField>
              </div>

              <FormField label={isVi ? "Nhãn (Tags)" : "Tags"}>
                <TagInput
                  value={tags}
                  onChange={setTags}
                  maxTags={4}
                  suggestions={["ui", "api", "docs", "qa"]}
                  placeholder={isVi ? "Thêm nhãn..." : "Add tag..."}
                />
              </FormField>

              <FileDropzone
                files={files}
                onFilesChange={setFiles}
                maxFiles={2}
                accept="image/*,.pdf,.json,.md,.txt"
                label={isVi ? "Đính kèm tệp" : "Attach files"}
                hint={isVi ? "Kéo thả hoặc bấm chọn · tối đa 2 tệp" : "Drag & drop or browse · max 2 files"}
                browseLabel={isVi ? "Chọn tệp" : "Browse"}
                className="text-xs"
              />

              <Button type="submit" className="w-full">
                <SendIcon size={14} />
                {t.home.realAppSubmit}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="min-w-0 space-y-6 lg:col-span-7">
          <DataFlow
            key={flowTriggerKey}
            title={isVi ? "DATAFLOW PIPELINE" : "DATAFLOW PIPELINE"}
            initialPayload={flowPayload}
            nodes={flowNodes}
            autoRun={flowTriggerKey > 0}
            stepDelayMs={320}
            onRunComplete={handleFlowComplete}
          />

          <PixelChart
            title={isVi ? "THỐNG KÊ TÁC VỤ ĐÃ XỬ LÝ" : "DISPATCHED TASK METRICS"}
            subtitle={isVi ? "Cột cuối tăng ngay khi pipeline hoàn tất" : "Latest bar increments on each successful flow"}
            data={chartData}
            unit=""
            height={155}
          />
        </div>
      </div>

      {/* Middle row: DataTable */}
      <DataTable
        title={isVi ? "BẢNG TÁC VỤ ĐÃ ĐỒNG BỘ" : "SYNCED TASK TABLE"}
        data={records}
        columns={tableColumns}
        pageSize={4}
        selectable
        searchPlaceholder={isVi ? "Tìm theo ID, tiêu đề, hạn..." : "Search ID, title, due..."}
        bulkActions={(rows) => (
          <Badge variant="accent">
            {rows.length} {isVi ? "hàng" : "rows"}
          </Badge>
        )}
      />

      {/* Bottom row: Kanban + DraggableFrame */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-2 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="nb-font-display text-sm font-bold uppercase">
              KanbanBoard
            </span>
            <Link to="/docs/components/kanban-board" className="no-underline">
              <Button size="sm" variant="ghost">
                {t.common.openDemo} →
              </Button>
            </Link>
          </div>
          <KanbanBoard
            columns={columns}
            onMoveCard={moveCard}
            allowAddCard
            onAddCard={(colId, title) =>
              setColumns((prev) =>
                prev.map((c) =>
                  c.id === colId
                    ? { ...c, cards: [...c.cards, { id: `u-${Date.now()}`, title, tag: "NEW", priority: "low" }] }
                    : c,
                ),
              )
            }
            addButtonLabel={isVi ? "Thêm thẻ" : "Add card"}
            addCardPlaceholder={isVi ? "Tên công việc..." : "Task title..."}
            emptyColumnText={isVi ? "Kéo thả thẻ vào đây" : "Drop a card here"}
          />
        </div>

        <div className="min-w-0 space-y-2 lg:col-span-4">
          <span className="nb-font-display block text-sm font-bold uppercase">
            DraggableFrame
          </span>
          <div className="nb-inset relative h-64 w-full overflow-hidden bg-[var(--nb-surface-alt)]">
            <DraggableFrame
              title={isVi ? "BẢNG GHI CHÚ" : "FLOATING INSPECTOR"}
              initialPosition={{ x: 12, y: 12 }}
              className="w-56 max-w-[calc(100%-1rem)]"
            >
              <div className="space-y-1.5 text-xs">
                <div className="font-bold">
                  {isVi ? "Kéo khung tự do" : "Pointer-draggable"}
                </div>
                <p className="text-[11px] leading-relaxed text-[var(--nb-muted)]">
                  {isVi
                    ? "Tự kẹp tọa độ bên trong khung cha để không tràn trên mobile."
                    : "Clamped inside parent bounds so it never overflows on mobile."}
                </p>
                <Badge variant="success">
                  {records.length} {isVi ? "bản ghi" : "records"}
                </Badge>
              </div>
            </DraggableFrame>
          </div>
        </div>
      </div>
    </div>
  );
}
