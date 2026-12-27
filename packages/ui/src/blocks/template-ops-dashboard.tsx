/**
 * @registry
 * name="template-ops-dashboard"
 * type="block"
 * title="Pixel SaaS Ops Dashboard Template"
 * description="Complete interactive retro-modern SaaS analytics & incident operations dashboard combining AnnouncementBar, AnimatedNumber KPIs, UptimeBar, PixelHeatmap, PixelChart, DataTable, KanbanBoard, ActivityFeed, SecretField, and NotificationCenter."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons,animated-number,announcement-bar,badge,button,secret-field,tabs,uptime-heatmap,pixel-chart,data-table,kanban-board,timeline,notification-center"
 */

import * as React from "react";
import { AnimatedNumber } from "../components/animated-number";
import { AnnouncementBar } from "../components/announcement-bar";
import { Badge } from "../components/badge";
import { Button } from "../components/button";
import { SecretField } from "../components/secret-field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/tabs";
import {
  ActivityIcon,
  BarChartIcon,
  BoltIcon,
  CheckCircleIcon,
  KeyIcon,
  PlusIcon,
  ServerIcon,
  ShieldIcon,
  TableIcon,
  WarningIcon,
} from "../icons";
import { cn } from "../lib/cn";
import {
  DataTable,
  type DataTableColumn,
} from "./data-table";
import {
  KanbanBoard,
  type KanbanColumn,
} from "./kanban-board";
import {
  NotificationCenter,
  type NotificationItem,
} from "./notification-center";
import {
  PixelChart,
  type PixelChartPoint,
} from "./pixel-chart";
import {
  ActivityFeed,
  type ActivityFeedItem,
} from "./timeline";
import {
  PixelHeatmap,
  UptimeBar,
  type HeatmapDay,
  type UptimeDay,
} from "./uptime-heatmap";

export interface TemplateOpsDashboardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  locale?: "en" | "vi";
  className?: string;
}

type Timeframe = "24H" | "7D" | "30D";

interface ReleaseRow {
  id: string;
  version: string;
  env: "production" | "staging" | "preview";
  status: "healthy" | "canary" | "degraded";
  latencyMs: number;
  actor: string;
  deployedAt: string;
}

interface DemoKeyItem {
  id: string;
  labelEn: string;
  labelVi: string;
  descEn: string;
  descVi: string;
  value: string;
}

const COPY = {
  en: {
    announcement:
      "Nibble UI v0.8 live — 5 pixel eras synchronized across registry & docs.",
    announcementCta: "View Releases",
    brand: "NIBBLE OPS CENTER",
    subtitle: "Analytics & Incident Operations",
    healthy: "HEALTHY",
    triggerDeploy: "+ Trigger Deploy",
    notificationsTitle: "Ops Alerts",
    emptyNotif: "No operational alerts.",
    emptyUnread: "All alerts acknowledged.",
    all: "All",
    unread: "Unread",
    markAllRead: "Mark all read",
    clearAll: "Clear",
    markRead: "Mark read",
    dismiss: "Dismiss",
    kpis: {
      requests: "Requests/min",
      uptime: "Uptime %",
      agents: "Active Agents",
      errors: "Error Rate",
    },
    tabs: {
      overview: "Overview",
      deployments: "Deployments & Data",
      kanban: "Sprint Board",
      keys: "API Keys",
    },
    uptimeService: "Edge Registry & Docs API",
    uptimeDesc: "Multi-region pixel asset CDN · 45-day rolling window",
    uptimeLabels: {
      operational: "Operational",
      degraded: "Degraded",
      outage: "Outage",
      maintenance: "Maintenance",
      latency: "Latency",
      uptime: "uptime",
      selectHint: "Hover or click a day bar to inspect details",
    },
    heatmapTitle: "90-Day Deployment Cadence",
    heatmapLabels: {
      less: "Less",
      more: "More",
      totalLabel: "deploys",
    },
    chartTitle: "Traffic Throughput",
    chartSubtitle: "Edge requests per interval",
    feedTitle: "Live Event Stream",
    tableTitle: "Release History",
    searchPlaceholder: "Search version, actor, env...",
    cols: {
      version: "Version",
      env: "Environment",
      status: "Status",
      latency: "Latency",
      actor: "Actor",
      deployedAt: "Timestamp",
    },
    kanbanAddPlaceholder: "New ops task...",
    kanbanAddButton: "Add task",
    kanbanEmpty: "No tasks in this column",
    kanbanCols: {
      backlog: "Backlog",
      progress: "In Progress",
      done: "Shipped",
    },
    keysWarningTitle: "DEMO KEYS ONLY — NOT REAL CREDENTIALS",
    keysWarningBody:
      "These mock tokens are generated client-side solely for previewing SecretField reveal, copy, and rotate interactions.",
    copyLabel: "Copy",
    copiedLabel: "Copied!",
    rotateLabel: "Rotate",
    deployNotifTitle: "Deploy triggered",
    deployFeedTitle: "Production release pushed",
    moveNotifTitle: "Sprint card moved",
    rotateNotifTitle: "Demo key rotated",
  },
  vi: {
    announcement:
      "Nibble UI v0.8 đã lên sóng — 5 thời đại pixel đồng bộ trên registry & docs.",
    announcementCta: "Xem bản phát hành",
    brand: "NIBBLE OPS CENTER",
    subtitle: "Phân tích & Vận hành sự cố",
    healthy: "ỔN ĐỊNH",
    triggerDeploy: "+ Triển khai",
    notificationsTitle: "Cảnh báo vận hành",
    emptyNotif: "Không có cảnh báo nào.",
    emptyUnread: "Đã xử lý toàn bộ cảnh báo.",
    all: "Tất cả",
    unread: "Chưa đọc",
    markAllRead: "Đọc hết",
    clearAll: "Xóa",
    markRead: "Đã đọc",
    dismiss: "Ẩn",
    kpis: {
      requests: "Yêu cầu/phút",
      uptime: "Uptime %",
      agents: "Agent hoạt động",
      errors: "Tỷ lệ lỗi",
    },
    tabs: {
      overview: "Tổng quan",
      deployments: "Triển khai",
      kanban: "Bảng Kanban",
      keys: "Khóa API",
    },
    uptimeService: "API Edge Registry & Docs",
    uptimeDesc: "CDN tài nguyên pixel đa vùng · cửa sổ 45 ngày",
    uptimeLabels: {
      operational: "Hoạt động tốt",
      degraded: "Suy giảm",
      outage: "Gián đoạn",
      maintenance: "Bảo trì",
      latency: "Độ trễ",
      uptime: "uptime",
      selectHint: "Di chuột hoặc bấm vào thanh ngày để xem chi tiết",
    },
    heatmapTitle: "Tần suất triển khai 90 ngày",
    heatmapLabels: {
      less: "Ít",
      more: "Nhiều",
      totalLabel: "lần deploy",
    },
    chartTitle: "Lưu lượng truy cập",
    chartSubtitle: "Số yêu cầu edge theo chu kỳ",
    feedTitle: "Luồng sự kiện trực tiếp",
    tableTitle: "Lịch sử phát hành",
    searchPlaceholder: "Tìm phiên bản, người deploy, môi trường...",
    cols: {
      version: "Phiên bản",
      env: "Môi trường",
      status: "Trạng thái",
      latency: "Độ trễ",
      actor: "Người chạy",
      deployedAt: "Thời gian",
    },
    kanbanAddPlaceholder: "Thêm tác vụ ops...",
    kanbanAddButton: "Thêm việc",
    kanbanEmpty: "Chưa có tác vụ trong cột",
    kanbanCols: {
      backlog: "Chờ xử lý",
      progress: "Đang làm",
      done: "Hoàn tất",
    },
    keysWarningTitle: "CHỈ LÀ KHÓA MẪU DEMO — KHÔNG PHẢI KEY THẬT",
    keysWarningBody:
      "Các chuỗi mô phỏng này chỉ được tạo ở phía trình duyệt để thử nghiệm ẩn/hiện, sao chép và xoay khóa trên SecretField.",
    copyLabel: "Sao chép",
    copiedLabel: "Đã chép!",
    rotateLabel: "Xoay khóa",
    deployNotifTitle: "Đã kích hoạt deploy",
    deployFeedTitle: "Đã đẩy bản phát hành production",
    moveNotifTitle: "Đã chuyển thẻ Kanban",
    rotateNotifTitle: "Đã xoay khóa demo",
  },
} as const;

const TIMEFRAME_KPI_BASE: Record<
  Timeframe,
  { requests: number; uptime: number; agents: number; errors: number }
> = {
  "24H": { requests: 14_280, uptime: 99.94, agents: 18, errors: 0.14 },
  "7D": { requests: 19_640, uptime: 99.91, agents: 24, errors: 0.19 },
  "30D": { requests: 28_410, uptime: 99.87, agents: 31, errors: 0.23 },
};

const TIMEFRAME_CHART: Record<Timeframe, PixelChartPoint[]> = {
  "24H": [
    { label: "00h", value: 92 },
    { label: "04h", value: 78 },
    { label: "08h", value: 134 },
    { label: "12h", value: 182 },
    { label: "16h", value: 215 },
    { label: "20h", value: 168 },
    { label: "Now", value: 204 },
  ],
  "7D": [
    { label: "Mon", value: 142 },
    { label: "Tue", value: 168 },
    { label: "Wed", value: 155 },
    { label: "Thu", value: 196 },
    { label: "Fri", value: 240 },
    { label: "Sat", value: 121 },
    { label: "Sun", value: 149 },
  ],
  "30D": [
    { label: "W1", value: 180 },
    { label: "W2", value: 212 },
    { label: "W3", value: 248 },
    { label: "W4", value: 290 },
  ],
};

function generateUptimeDays(): UptimeDay[] {
  const days: UptimeDay[] = [];
  const start = new Date(Date.UTC(2026, 10, 13));
  for (let i = 0; i < 45; i++) {
    const d = new Date(start.getTime() + i * 86_400_000);
    const iso = d.toISOString().slice(0, 10);
    const status =
      i === 18
        ? "degraded"
        : i === 31
          ? "maintenance"
          : "operational";
    days.push({
      date: iso,
      status,
      latencyMs: status === "degraded" ? 186 : 24 + ((i * 7) % 19),
      note:
        status === "degraded"
          ? "Brief CDN cache purge spike"
          : status === "maintenance"
            ? "Scheduled registry index sync"
            : undefined,
    });
  }
  return days;
}

function generateHeatmapDays(): HeatmapDay[] {
  const days: HeatmapDay[] = [];
  const start = new Date(Date.UTC(2026, 8, 29));
  for (let i = 0; i < 91; i++) {
    const d = new Date(start.getTime() + i * 86_400_000);
    const iso = d.toISOString().slice(0, 10);
    const seed = (i * 17 + (i % 5) * 9) % 13;
    const count = i % 7 === 0 ? Math.max(0, seed - 7) : seed;
    days.push({
      date: iso,
      count,
      label: count > 0 ? `${count} builds` : "quiet day",
    });
  }
  return days;
}

const STATIC_UPTIME_DAYS = generateUptimeDays();
const STATIC_HEATMAP_DAYS = generateHeatmapDays();

const INITIAL_RELEASES: ReleaseRow[] = [
  {
    id: "rel-80",
    version: "v0.8.0-rc.2",
    env: "production",
    status: "healthy",
    latencyMs: 28,
    actor: "pixel-bot",
    deployedAt: "2026-12-27 14:40",
  },
  {
    id: "rel-79",
    version: "v0.8.0-rc.1",
    env: "staging",
    status: "canary",
    latencyMs: 35,
    actor: "lead-web",
    deployedAt: "2026-12-27 13:15",
  },
  {
    id: "rel-78",
    version: "v0.7.4",
    env: "production",
    status: "healthy",
    latencyMs: 31,
    actor: "release-ci",
    deployedAt: "2026-12-26 21:02",
  },
  {
    id: "rel-77",
    version: "v0.7.3",
    env: "preview",
    status: "degraded",
    latencyMs: 112,
    actor: "qa-runner",
    deployedAt: "2026-12-26 16:18",
  },
  {
    id: "rel-76",
    version: "v0.7.2",
    env: "production",
    status: "healthy",
    latencyMs: 26,
    actor: "pixel-bot",
    deployedAt: "2026-12-25 19:50",
  },
  {
    id: "rel-75",
    version: "v0.7.1",
    env: "staging",
    status: "healthy",
    latencyMs: 29,
    actor: "lead-core",
    deployedAt: "2026-12-24 11:25",
  },
];

function buildInitialKanban(locale: "en" | "vi"): KanbanColumn[] {
  const t = COPY[locale];
  return [
    {
      id: "backlog",
      title: t.kanbanCols.backlog,
      color: "var(--nb-info)",
      cards: [
        {
          id: "k-1",
          title:
            locale === "vi"
              ? "Kiểm tra tương phản win98 tối"
              : "Audit win98 dark contrast",
          tag: "a11y",
          priority: "medium",
        },
        {
          id: "k-2",
          title:
            locale === "vi"
              ? "Thêm benchmark SVG heatmap"
              : "Add heatmap SVG benchmark",
          tag: "perf",
          priority: "low",
        },
      ],
    },
    {
      id: "progress",
      title: t.kanbanCols.progress,
      color: "var(--nb-warning)",
      cards: [
        {
          id: "k-3",
          title:
            locale === "vi"
              ? "Đồng bộ template CLI v0.8"
              : "Sync CLI v0.8 templates",
          tag: "cli",
          priority: "high",
        },
      ],
    },
    {
      id: "done",
      title: t.kanbanCols.done,
      color: "var(--nb-success)",
      cards: [
        {
          id: "k-4",
          title:
            locale === "vi"
              ? "Khóa test tràn ngang 360px"
              : "Lock 360px overflow tests",
          tag: "qa",
          priority: "high",
        },
      ],
    },
  ];
}

function buildInitialFeed(locale: "en" | "vi"): ActivityFeedItem[] {
  return [
    {
      id: "ev-1",
      title:
        locale === "vi"
          ? "Phát hành v0.8.0-rc.2 ổn định"
          : "v0.8.0-rc.2 healthy on edge",
      description:
        locale === "vi"
          ? "82 mục registry đồng bộ trên 3 vùng CDN."
          : "82 registry items synced across 3 CDN regions.",
      timestamp: "14:40",
      actor: "pixel-bot",
      kind: "success",
    },
    {
      id: "ev-2",
      title:
        locale === "vi"
          ? "Cảnh báo độ trễ tạm thời"
          : "Transient latency spike resolved",
      description:
        locale === "vi"
          ? "Preview cluster quay về 28ms sau khi xả cache."
          : "Preview cluster returned to 28ms after cache purge.",
      timestamp: "13:18",
      actor: "watchdog",
      kind: "warning",
    },
    {
      id: "ev-3",
      title:
        locale === "vi"
          ? "Kiểm tra bảo mật token hoàn tất"
          : "Secret hygiene scan passed",
      description:
        locale === "vi"
          ? "0 khóa thật được phát hiện trong nhánh phát hành."
          : "0 live credentials found in release branch.",
      timestamp: "12:05",
      actor: "ci-guard",
      kind: "info",
    },
  ];
}

const INITIAL_DEMO_KEYS: DemoKeyItem[] = [
  {
    id: "pub",
    labelEn: "Public Showcase Key (mock)",
    labelVi: "Khóa Showcase công khai (mẫu)",
    descEn: "Fake client-only preview token for UI testing.",
    descVi: "Chuỗi giả phía client dùng để test giao diện.",
    value: "nbl_demo_pub_0000_showcase_preview_only",
  },
  {
    id: "stg",
    labelEn: "Staging Sandbox Token (mock)",
    labelVi: "Token Staging thử nghiệm (mẫu)",
    descEn: "Placeholder sandbox string — never grants API access.",
    descVi: "Chuỗi mẫu sandbox — không cấp quyền gọi API thật.",
    value: "nbl_demo_stg_0000_local_sandbox_token",
  },
  {
    id: "whk",
    labelEn: "Webhook Signing Secret (mock)",
    labelVi: "Khóa ký Webhook (mẫu)",
    descEn: "Simulated signing value for demoing mask & rotate.",
    descVi: "Giá trị mô phỏng để thử ẩn/hiện và xoay khóa.",
    value: "nbl_demo_whk_0000_example_not_a_real_key",
  },
];

function nowTimeStr(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes(),
  ).padStart(2, "0")}`;
}

function makeMockRotatedKey(prefix: string, seq: number): string {
  const tag = String(1000 + ((seq * 7919) % 8999));
  return `nbl_demo_${prefix}_${tag}_rotated_preview_only`;
}

/**
 * Full-app interactive pixel SaaS Operations Dashboard template combining
 * AnnouncementBar, AnimatedNumber KPIs, UptimeBar, PixelHeatmap, PixelChart,
 * DataTable, KanbanBoard, ActivityFeed, SecretField, and NotificationCenter.
 */
export function TemplateOpsDashboard({
  locale = "en",
  className,
  ...rest
}: TemplateOpsDashboardProps) {
  const t = COPY[locale];
  const seqRef = React.useRef(1);

  const [activeTab, setActiveTab] = React.useState("overview");
  const [timeframe, setTimeframe] = React.useState<Timeframe>("24H");
  const [deployCount, setDeployCount] = React.useState(0);
  const [releases, setReleases] = React.useState<ReleaseRow[]>(INITIAL_RELEASES);
  const [kanbanCols, setKanbanCols] = React.useState<KanbanColumn[]>(() =>
    buildInitialKanban(locale),
  );
  const [feedItems, setFeedItems] = React.useState<ActivityFeedItem[]>(() =>
    buildInitialFeed(locale),
  );
  const [notifications, setNotifications] = React.useState<NotificationItem[]>(
    () => [
      {
        id: "ops-n-1",
        title:
          locale === "vi" ? "Tất cả vùng ổn định" : "All regions operational",
        message: "SLA 99.94% · p95 latency 28ms",
        timestamp: "14:40",
        kind: "success",
        read: false,
      },
      {
        id: "ops-n-2",
        title:
          locale === "vi" ? "Sẵn sàng deploy v0.8" : "Ready for v0.8 deploy",
        message:
          locale === "vi"
            ? "Bấm + Triển khai để mô phỏng bản release mới."
            : "Click + Trigger Deploy to simulate a live release.",
        timestamp: "14:42",
        kind: "info",
        read: false,
      },
    ],
  );
  const [demoKeys, setDemoKeys] = React.useState<DemoKeyItem[]>(INITIAL_DEMO_KEYS);

  React.useEffect(() => {
    setKanbanCols((prev) =>
      prev.map((col) => ({
        ...col,
        title:
          col.id === "backlog"
            ? COPY[locale].kanbanCols.backlog
            : col.id === "progress"
              ? COPY[locale].kanbanCols.progress
              : COPY[locale].kanbanCols.done,
      })),
    );
  }, [locale]);

  const kpiValues = React.useMemo(() => {
    const base = TIMEFRAME_KPI_BASE[timeframe];
    return {
      requests: base.requests + deployCount * 640,
      uptime: Math.min(99.99, Number((base.uptime + deployCount * 0.01).toFixed(2))),
      agents: base.agents + deployCount * 2,
      errors: Math.max(0.02, Number((base.errors - deployCount * 0.01).toFixed(2))),
    };
  }, [timeframe, deployCount]);

  const chartData = React.useMemo(() => {
    const base = TIMEFRAME_CHART[timeframe];
    if (deployCount === 0) return base;
    return base.map((pt, idx) =>
      idx === base.length - 1
        ? { ...pt, value: pt.value + deployCount * 22 }
        : pt,
    );
  }, [timeframe, deployCount]);

  const handleTriggerDeploy = () => {
    const nextCount = deployCount + 1;
    const seq = ++seqRef.current;
    const version = `v0.8.${nextCount}`;
    const stamp = nowTimeStr();
    const fullStamp = `2026-12-27 ${stamp}`;

    setDeployCount(nextCount);
    setReleases((prev) => [
      {
        id: `rel-live-${seq}`,
        version,
        env: "production",
        status: "healthy",
        latencyMs: 22 + (seq % 9),
        actor: "operator",
        deployedAt: fullStamp,
      },
      ...prev,
    ]);
    setFeedItems((prev) => [
      {
        id: `ev-deploy-${seq}`,
        title: `${t.deployFeedTitle} (${version})`,
        description:
          locale === "vi"
            ? "Đã tăng lưu lượng edge và đồng bộ toàn bộ 82 mục."
            : "Traffic scaled cleanly with 82 synced registry items.",
        timestamp: stamp,
        actor: "operator",
        kind: "success",
      },
      ...prev,
    ]);
    setNotifications((prev) => [
      {
        id: `notif-deploy-${seq}`,
        title: `${t.deployNotifTitle}: ${version}`,
        message:
          locale === "vi"
            ? "Production khỏe mạnh · độ trễ thấp."
            : "Production healthy · low latency.",
        timestamp: stamp,
        kind: "success",
        read: false,
      },
      ...prev,
    ]);
  };

  const handleMoveCard = (
    cardId: string,
    fromColumnId: string,
    toColumnId: string,
  ) => {
    let movedTitle = cardId;
    setKanbanCols((prev) => {
      const fromCol = prev.find((c) => c.id === fromColumnId);
      const card = fromCol?.cards.find((item) => item.id === cardId);
      if (!card) return prev;
      movedTitle = card.title;
      return prev.map((col) => {
        if (col.id === fromColumnId) {
          return { ...col, cards: col.cards.filter((item) => item.id !== cardId) };
        }
        if (col.id === toColumnId) {
          return { ...col, cards: [...col.cards, card] };
        }
        return col;
      });
    });

    const seq = ++seqRef.current;
    const stamp = nowTimeStr();
    setNotifications((prev) => [
      {
        id: `notif-move-${seq}`,
        title: t.moveNotifTitle,
        message: `${movedTitle} -> ${toColumnId}`,
        timestamp: stamp,
        kind: "info",
        read: false,
      },
      ...prev,
    ]);
  };

  const handleAddCard = (columnId: string, title: string) => {
    const seq = ++seqRef.current;
    setKanbanCols((prev) =>
      prev.map((col) =>
        col.id === columnId
          ? {
              ...col,
              cards: [
                ...col.cards,
                { id: `k-new-${seq}`, title, tag: "ops", priority: "medium" },
              ],
            }
          : col,
      ),
    );
  };

  const handleRotateDemoKey = (keyId: string) => {
    const seq = ++seqRef.current;
    const nextValue = makeMockRotatedKey(keyId, seq);
    setDemoKeys((prev) =>
      prev.map((k) => (k.id === keyId ? { ...k, value: nextValue } : k)),
    );
    setNotifications((prev) => [
      {
        id: `notif-key-${seq}`,
        title: t.rotateNotifTitle,
        message: `${keyId.toUpperCase()} -> ${nextValue.slice(0, 18)}…`,
        timestamp: nowTimeStr(),
        kind: "warning",
        read: false,
      },
      ...prev,
    ]);
  };

  const columns: DataTableColumn<ReleaseRow>[] = React.useMemo(
    () => [
      {
        key: "version",
        header: t.cols.version,
        sortable: true,
        render: (row) => (
          <code className="font-mono font-bold text-[var(--nb-fg)]">
            {row.version}
          </code>
        ),
      },
      {
        key: "env",
        header: t.cols.env,
        sortable: true,
        render: (row) => (
          <Badge
            variant={row.env === "production" ? "accent" : "outline"}
            className="text-[10px]"
          >
            {row.env}
          </Badge>
        ),
      },
      {
        key: "status",
        header: t.cols.status,
        sortable: true,
        render: (row) => (
          <Badge
            variant={
              row.status === "healthy"
                ? "success"
                : row.status === "degraded"
                  ? "danger"
                  : "warning"
            }
            className="text-[10px]"
          >
            {row.status}
          </Badge>
        ),
      },
      {
        key: "latencyMs",
        header: t.cols.latency,
        sortable: true,
        align: "right",
        render: (row) => (
          <span className="font-mono tabular-nums">{row.latencyMs}ms</span>
        ),
      },
      {
        key: "actor",
        header: t.cols.actor,
        sortable: true,
      },
      {
        key: "deployedAt",
        header: t.cols.deployedAt,
        sortable: true,
        render: (row) => (
          <span className="font-mono text-[11px] text-[var(--nb-muted)] whitespace-nowrap">
            {row.deployedAt}
          </span>
        ),
      },
    ],
    [t.cols],
  );

  return (
    <div
      data-slot="template-ops-dashboard"
      data-locale={locale}
      className={cn(
        "nb-frame flex w-full min-w-0 flex-col overflow-hidden bg-[var(--nb-bg)] text-[var(--nb-fg)]",
        className,
      )}
      {...rest}
    >
      {/* Top Dismissible Announcement Bar */}
      <AnnouncementBar
        id="ops-v08-banner"
        message={t.announcement}
        variant="accent"
        actionLabel={t.announcementCta}
        onAction={() => setActiveTab("deployments")}
        dismissible
        className="border-x-0 border-t-0"
      />

      {/* Dashboard Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
          >
            <ServerIcon size={16} />
          </span>
          <div className="min-w-0">
            <h2 className="nb-font-display m-0 truncate text-sm font-bold tracking-wide sm:text-base">
              {t.brand}
            </h2>
            <p className="m-0 truncate font-mono text-[10px] text-[var(--nb-muted)]">
              {t.subtitle}
            </p>
          </div>
          <Badge variant="success" className="text-[10px]">
            {t.healthy}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Timeframe Switcher */}
          <div
            role="group"
            aria-label="Timeframe"
            className="inline-flex border-2 border-[var(--nb-border)] bg-[var(--nb-bg)] p-0.5"
          >
            {(["24H", "7D", "30D"] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                aria-pressed={timeframe === tf}
                onClick={() => setTimeframe(tf)}
                className={cn(
                  "nb-font-display cursor-pointer border-0 px-2 py-1 text-[11px] font-bold leading-none",
                  timeframe === tf
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "bg-transparent text-[var(--nb-muted)] hover:text-[var(--nb-fg)]",
                )}
              >
                {tf}
              </button>
            ))}
          </div>

          <NotificationCenter
            notifications={notifications}
            title={t.notificationsTitle}
            emptyText={t.emptyNotif}
            emptyUnreadText={t.emptyUnread}
            allLabel={t.all}
            unreadLabel={t.unread}
            markAllReadLabel={t.markAllRead}
            clearAllLabel={t.clearAll}
            markReadLabel={t.markRead}
            dismissLabel={t.dismiss}
            align="right"
            onMarkRead={(id) =>
              setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
              )
            }
            onMarkAllRead={() =>
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
            }
            onDismiss={(id) =>
              setNotifications((prev) => prev.filter((n) => n.id !== id))
            }
            onClearAll={() => setNotifications([])}
          />

          <Button
            variant="primary"
            size="sm"
            onClick={handleTriggerDeploy}
            className="gap-1.5"
          >
            <PlusIcon size={13} />
            <span>{t.triggerDeploy.replace(/^\+\s*/, "")}</span>
          </Button>
        </div>
      </header>

      <div className="flex min-w-0 flex-col gap-4 p-3 sm:p-4">
        {/* 4 KPI Tiles Row */}
        <section
          aria-label="Key metrics"
          className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="nb-surface flex min-w-0 flex-col gap-1.5 p-3">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              <span className="truncate">{t.kpis.requests}</span>
              <ActivityIcon size={14} className="shrink-0 text-[var(--nb-accent)]" />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <AnimatedNumber
                value={kpiValues.requests}
                durationMs={320}
                className="nb-font-display text-2xl font-bold tabular-nums text-[var(--nb-fg)]"
              />
              <Badge variant="accent" className="text-[10px]">
                {timeframe}
              </Badge>
            </div>
          </div>

          <div className="nb-surface flex min-w-0 flex-col gap-1.5 p-3">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              <span className="truncate">{t.kpis.uptime}</span>
              <CheckCircleIcon size={14} className="shrink-0 text-[var(--nb-success)]" />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <AnimatedNumber
                value={kpiValues.uptime}
                decimals={2}
                suffix="%"
                durationMs={320}
                className="nb-font-display text-2xl font-bold tabular-nums text-[var(--nb-fg)]"
              />
              <Badge variant="success" className="text-[10px]">
                SLA
              </Badge>
            </div>
          </div>

          <div className="nb-surface flex min-w-0 flex-col gap-1.5 p-3">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              <span className="truncate">{t.kpis.agents}</span>
              <BoltIcon size={14} className="shrink-0 text-[var(--nb-warning)]" />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <AnimatedNumber
                value={kpiValues.agents}
                durationMs={320}
                className="nb-font-display text-2xl font-bold tabular-nums text-[var(--nb-fg)]"
              />
              <Badge variant="default" className="text-[10px]">
                +{deployCount}
              </Badge>
            </div>
          </div>

          <div className="nb-surface flex min-w-0 flex-col gap-1.5 p-3">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              <span className="truncate">{t.kpis.errors}</span>
              <ShieldIcon size={14} className="shrink-0 text-[var(--nb-info)]" />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <AnimatedNumber
                value={kpiValues.errors}
                decimals={2}
                suffix="%"
                durationMs={320}
                className="nb-font-display text-2xl font-bold tabular-nums text-[var(--nb-fg)]"
              />
              <Badge variant="outline" className="text-[10px]">
                p95
              </Badge>
            </div>
          </div>
        </section>

        {/* Main Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="min-w-0">
          <TabsList className="w-full justify-start sm:w-auto">
            <TabsTrigger value="overview" className="text-xs sm:text-sm">
              <BarChartIcon size={13} />
              <span>{t.tabs.overview}</span>
            </TabsTrigger>
            <TabsTrigger value="deployments" className="text-xs sm:text-sm">
              <TableIcon size={13} />
              <span>{t.tabs.deployments}</span>
            </TabsTrigger>
            <TabsTrigger value="kanban" className="text-xs sm:text-sm">
              <ActivityIcon size={13} />
              <span>{t.tabs.kanban}</span>
            </TabsTrigger>
            <TabsTrigger value="keys" className="text-xs sm:text-sm">
              <KeyIcon size={13} />
              <span>{t.tabs.keys}</span>
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Overview */}
          <TabsContent value="overview" className="flex min-w-0 flex-col gap-4">
            <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 xl:grid-cols-[minmax(0,1fr)_auto]">
              <UptimeBar
                serviceName={t.uptimeService}
                description={t.uptimeDesc}
                days={STATIC_UPTIME_DAYS}
                uptimePercent={kpiValues.uptime}
                labels={t.uptimeLabels}
                className="flex flex-col justify-between"
              />

              <PixelHeatmap
                title={t.heatmapTitle}
                data={STATIC_HEATMAP_DAYS}
                weeks={13}
                legendLabels={t.heatmapLabels}
              />
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
              <PixelChart
                data={chartData}
                title={`${t.chartTitle} (${timeframe})`}
                subtitle={t.chartSubtitle}
                unit=" req/s"
                height={190}
                allowToggleType
              />
              <ActivityFeed
                title={t.feedTitle}
                items={feedItems}
                filterable
                maxVisible={5}
              />
            </div>
          </TabsContent>

          {/* Tab 2: Deployments & Data */}
          <TabsContent value="deployments" className="min-w-0">
            <DataTable
              title={t.tableTitle}
              data={releases}
              columns={columns}
              rowKey="id"
              searchable
              searchPlaceholder={t.searchPlaceholder}
              pageSize={5}
              selectable
            />
          </TabsContent>

          {/* Tab 3: Sprint Board */}
          <TabsContent value="kanban" className="min-w-0">
            <KanbanBoard
              columns={kanbanCols}
              onMoveCard={handleMoveCard}
              onAddCard={handleAddCard}
              allowAddCard
              addCardPlaceholder={t.kanbanAddPlaceholder}
              addButtonLabel={t.kanbanAddButton}
              emptyColumnText={t.kanbanEmpty}
            />
          </TabsContent>

          {/* Tab 4: Mock Demo API Keys */}
          <TabsContent value="keys" className="flex min-w-0 flex-col gap-3">
            <div className="nb-surface flex items-start gap-2.5 border-l-4 border-l-[var(--nb-warning)] bg-[color-mix(in_srgb,var(--nb-warning)_12%,var(--nb-surface))] p-3">
              <WarningIcon
                size={16}
                className="mt-0.5 shrink-0 text-[var(--nb-warning)]"
              />
              <div className="min-w-0 space-y-0.5">
                <p className="nb-font-display m-0 text-xs font-bold tracking-wide text-[var(--nb-fg)]">
                  {t.keysWarningTitle}
                </p>
                <p className="m-0 text-xs leading-relaxed text-[var(--nb-muted)]">
                  {t.keysWarningBody}
                </p>
              </div>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-2">
              {demoKeys.map((item) => (
                <div key={item.id} className="nb-frame min-w-0 p-3">
                  <SecretField
                    id={`demo-secret-${item.id}`}
                    label={locale === "vi" ? item.labelVi : item.labelEn}
                    description={locale === "vi" ? item.descVi : item.descEn}
                    value={item.value}
                    showPrefix={12}
                    maskedByDefault
                    copyable
                    copyLabel={t.copyLabel}
                    copiedLabel={t.copiedLabel}
                    rotateLabel={t.rotateLabel}
                    onRotate={() => handleRotateDemoKey(item.id)}
                  />
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
