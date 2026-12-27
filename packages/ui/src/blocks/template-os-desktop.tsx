/**
 * @registry
 * name="template-os-desktop"
 * type="block"
 * title="Retro Pixel OS Desktop Template"
 * description="Interactive living pixel desktop OS featuring a 64-BIT 24-hour animated wallpaper, toggleable PixelWindow apps (Player, Terminal, Weather, Inventory Files, Control Center), top menu bar, and ArcadeDock taskbar."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons,pixel-scene,pixel-window,retro-terminal,pixel-player,pixel-living-card,inventory-grid,control-center,arcade-dock"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { NIBBLE_THEMES, type NibbleTheme } from "../lib/types";
import { useNibble } from "../provider/NibbleProvider";
import {
  ClockIcon,
  CloudIcon,
  CodeIcon,
  CpuIcon,
  FolderIcon,
  FolderOpenIcon,
  ImageIcon,
  LayersIcon,
  MusicIcon,
  RefreshIcon,
  SettingsIcon,
  SparklesIcon,
  SunIcon,
  TerminalIcon,
} from "../icons";
import { ArcadeDock, type ArcadeDockItem } from "./arcade-dock";
import { PixelControlCenter } from "./control-center";
import { InventoryGrid, type InventoryItem } from "./inventory-grid";
import { PixelWeatherWorld } from "./pixel-living-card";
import { PixelPlayer } from "./pixel-player";
import {
  PixelScene,
  type PixelSceneKind,
  type PixelWeatherKind,
} from "./pixel-scene";
import { PixelWindow } from "./pixel-window";
import { RetroTerminal, type RetroTerminalLine } from "./retro-terminal";

export type OsAppId = "terminal" | "player" | "weather" | "files";

export interface TemplateOsDesktopProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  locale?: "en" | "vi";
  initialScene?: PixelSceneKind;
  initialWeather?: PixelWeatherKind;
  initialHour?: number;
  initialOpenApps?: OsAppId[];
  className?: string;
}

const SCENE_OPTIONS: readonly PixelSceneKind[] = [
  "cottage",
  "castle",
  "cybercity",
  "meadow",
];

const WEATHER_OPTIONS: readonly PixelWeatherKind[] = [
  "sunny",
  "rain",
  "snow",
  "sakura",
  "storm",
];

const TIME_PRESETS = [
  { id: "dawn", hour: 6.2, en: "Dawn", vi: "Bình minh" },
  { id: "noon", hour: 12.0, en: "Noon", vi: "Trưa" },
  { id: "sunset", hour: 17.8, en: "Sunset", vi: "Hoàng hôn" },
  { id: "night", hour: 22.0, en: "Night", vi: "Đêm" },
] as const;

const SCENE_LABELS: Record<PixelSceneKind, { en: string; vi: string }> = {
  cottage: { en: "Cottage", vi: "Nhà gỗ" },
  castle: { en: "Castle", vi: "Lâu đài" },
  cybercity: { en: "Cybercity", vi: "Đô thị" },
  meadow: { en: "Meadow", vi: "Thảo nguyên" },
};

const APP_ORDER: readonly OsAppId[] = ["terminal", "player", "weather", "files"];

const COPY = {
  en: {
    osName: "NIBBLE OS",
    desktopHint: "64-BIT LIVING DESKTOP",
    resetLayout: "Reset Layout",
    controlCenter: "Controls",
    controlTitle: "System Control",
    lightLabel: "Wallpaper Hour",
    sceneGroup: "Wallpaper scene",
    timeGroup: "Wallpaper lighting",
    dockLabel: "OS taskbar dock",
    openPrefix: "Open",
    runningSuffix: "running",
    apps: {
      terminal: { label: "Terminal", title: "TERM.EXE" },
      player: { label: "Player", title: "CHIPTUNE.MP3" },
      weather: { label: "Weather", title: "WEATHER.APP" },
      files: { label: "Files", title: "ASSETS.INV" },
    },
    filesTitle: "SYSTEM VAULT",
    statusReady: "READY",
    statusApps: (n: number) => `${n} open`,
    emptyDesktopTitle: "Desktop Ready",
    emptyDesktopHint: "Launch an app from the dock below.",
    terminalBoot: [
      {
        id: "os-boot-1",
        type: "system" as const,
        text: "Nibble OS 64-BIT Kernel v8.0 — Bayer 4×4 Online.",
      },
      {
        id: "os-boot-2",
        type: "system" as const,
        text: "Commands: help · ls · theme · weather · scene · whoami · clear",
      },
    ],
    cmdHelp: [
      "Nibble OS Shell commands:",
      "  help              List available commands",
      "  ls                List mounted desktop apps & assets",
      "  theme [name]      Get or switch theme (8bit|gameboy|rpg|win98|neo)",
      "  weather [kind]    Change wallpaper weather (sunny|rain|snow|sakura|storm)",
      "  scene [name]      Change wallpaper scene (cottage|castle|cybercity|meadow)",
      "  whoami            Show active session profile",
      "  clear             Clear terminal buffer",
    ],
    cmdLs: [
      "terminal.exe   player.mp3   weather.app   assets.inv",
      "wallpapers/cottage.px64   castle.px64   cybercity.px64   meadow.px64",
    ],
    cmdWhoami: "architect@nibble-os (LV.99 · 64-BIT Desktop)",
    cmdUnknown: (cmd: string) =>
      `Command not found: ${cmd}. Type 'help' for commands.`,
    cmdThemeNow: (t: string, m: string) =>
      `Active theme: ${t} (${m}). Choose: ${NIBBLE_THEMES.join(", ")}`,
    cmdThemeSet: (t: string) => `Switched desktop theme to '${t}'.`,
    cmdThemeBad: (t: string) =>
      `Unknown theme '${t}'. Valid: ${NIBBLE_THEMES.join(", ")}.`,
    cmdWeatherNow: (w: string) =>
      `Active weather: ${w}. Choose: ${WEATHER_OPTIONS.join(", ")}`,
    cmdWeatherSet: (w: string) => `Wallpaper weather set to '${w}'.`,
    cmdWeatherBad: (w: string) =>
      `Unknown weather '${w}'. Valid: ${WEATHER_OPTIONS.join(", ")}.`,
    cmdSceneNow: (s: string) =>
      `Active scene: ${s}. Choose: ${SCENE_OPTIONS.join(", ")}`,
    cmdSceneSet: (s: string) => `Wallpaper scene switched to '${s}'.`,
    cmdSceneBad: (s: string) =>
      `Unknown scene '${s}'. Valid: ${SCENE_OPTIONS.join(", ")}.`,
  },
  vi: {
    osName: "NIBBLE OS",
    desktopHint: "DESKTOP SỐNG 64-BIT",
    resetLayout: "Xếp lại",
    controlCenter: "Điều khiển",
    controlTitle: "Trung tâm điều khiển",
    lightLabel: "Giờ ánh sáng nền",
    sceneGroup: "Chọn hình nền động",
    timeGroup: "Mốc ánh sáng nền",
    dockLabel: "Thanh dock ứng dụng",
    openPrefix: "Mở",
    runningSuffix: "đang chạy",
    apps: {
      terminal: { label: "Terminal", title: "TERM.EXE" },
      player: { label: "Nhạc", title: "CHIPTUNE.MP3" },
      weather: { label: "Thời tiết", title: "THOITIET.APP" },
      files: { label: "Tệp", title: "TAISAN.INV" },
    },
    filesTitle: "KHO TÀI SẢN HỆ THỐNG",
    statusReady: "SẴN SÀNG",
    statusApps: (n: number) => `${n} đang mở`,
    emptyDesktopTitle: "Màn hình sẵn sàng",
    emptyDesktopHint: "Chọn một ứng dụng ở thanh Dock bên dưới.",
    terminalBoot: [
      {
        id: "os-boot-1",
        type: "system" as const,
        text: "Nibble OS 64-BIT Kernel v8.0 — Bayer 4×4 sẵn sàng.",
      },
      {
        id: "os-boot-2",
        type: "system" as const,
        text: "Lệnh: help · ls · theme · weather · scene · whoami · clear",
      },
    ],
    cmdHelp: [
      "Danh sách lệnh Nibble OS Shell:",
      "  help              Xem danh sách lệnh",
      "  ls                Liệt kê ứng dụng & tệp trên desktop",
      "  theme [tên]       Xem/đổi theme (8bit|gameboy|rpg|win98|neo)",
      "  weather [loại]    Đổi thời tiết nền (sunny|rain|snow|sakura|storm)",
      "  scene [cảnh]      Đổi hình nền (cottage|castle|cybercity|meadow)",
      "  whoami            Thông tin phiên người dùng",
      "  clear             Xóa lịch sử terminal",
    ],
    cmdLs: [
      "terminal.exe   player.mp3   weather.app   assets.inv",
      "wallpapers/cottage.px64   castle.px64   cybercity.px64   meadow.px64",
    ],
    cmdWhoami: "architect@nibble-os (LV.99 · Desktop 64-BIT)",
    cmdUnknown: (cmd: string) =>
      `Không tìm thấy lệnh: ${cmd}. Gõ 'help' để xem hướng dẫn.`,
    cmdThemeNow: (t: string, m: string) =>
      `Theme hiện tại: ${t} (${m}). Chọn: ${NIBBLE_THEMES.join(", ")}`,
    cmdThemeSet: (t: string) => `Đã chuyển theme desktop sang '${t}'.`,
    cmdThemeBad: (t: string) =>
      `Không rõ theme '${t}'. Hợp lệ: ${NIBBLE_THEMES.join(", ")}.`,
    cmdWeatherNow: (w: string) =>
      `Thời tiết hiện tại: ${w}. Chọn: ${WEATHER_OPTIONS.join(", ")}`,
    cmdWeatherSet: (w: string) => `Đã đổi thời tiết hình nền sang '${w}'.`,
    cmdWeatherBad: (w: string) =>
      `Không rõ thời tiết '${w}'. Hợp lệ: ${WEATHER_OPTIONS.join(", ")}.`,
    cmdSceneNow: (s: string) =>
      `Cảnh nền hiện tại: ${s}. Chọn: ${SCENE_OPTIONS.join(", ")}`,
    cmdSceneSet: (s: string) => `Đã đổi hình nền sang '${s}'.`,
    cmdSceneBad: (s: string) =>
      `Không rõ cảnh '${s}'. Hợp lệ: ${SCENE_OPTIONS.join(", ")}.`,
  },
};

function buildDesktopFiles(locale: "en" | "vi"): InventoryItem[] {
  const isVi = locale === "vi";
  return [
    {
      id: "kernel-bayer",
      name: isVi ? "Bộ lọc Bayer 4×4" : "Bayer 4×4 Kernel",
      rarity: "legendary",
      category: isVi ? "Đồ họa" : "Engine",
      icon: <SparklesIcon size={20} />,
      equipped: true,
      description: isVi
        ? "Lõi dither theo thời gian thực cho toàn bộ hình nền 64-BIT."
        : "Real-time ordered dithering core driving 64-BIT wallpapers.",
      stats: [
        { label: "RES", value: "640×360" },
        { label: "FPS", value: 60 },
      ],
    },
    {
      id: "theme-pack",
      name: isVi ? "Gói 5 Thời đại Theme" : "5-Era Theme Pack",
      rarity: "legendary",
      category: isVi ? "Hệ thống" : "System",
      icon: <LayersIcon size={20} />,
      equipped: true,
      description: isVi
        ? "Biến đổi giao diện giữa 8-BIT, GameBoy, RPG, Win98 & Neo."
        : "Instant CSS token morphing across 8bit, gameboy, rpg, win98 & neo.",
      stats: [
        { label: "THEMES", value: 5 },
        { label: "MODES", value: 2 },
      ],
    },
    {
      id: "cottage-px",
      name: isVi ? "Nhà gỗ Hoàng hôn" : "Sunset Cottage",
      rarity: "epic",
      category: isVi ? "Hình nền" : "Wallpaper",
      icon: <ImageIcon size={20} />,
      description: isVi
        ? "Cảnh hồ phản chiếu, khói bếp ấm & ánh đèn cửa sổ."
        : "Lake reflection, chimney smoke, and warm glowing cottage windows.",
      stats: [
        { label: "SIZE", value: "64KB" },
        { label: "BIT", value: "64-BIT" },
      ],
    },
    {
      id: "chiptune-rom",
      name: isVi ? "ROM Nhạc 8-Bit" : "Chiptune ROM",
      rarity: "epic",
      category: isVi ? "Âm thanh" : "Audio",
      icon: <MusicIcon size={20} />,
      equipped: true,
      description: isVi
        ? "Bộ tổng hợp Web Audio phát giai điệu retro không cần file MP3."
        : "Pure Web Audio synthesizer producing zero-asset retro loops.",
      stats: [
        { label: "VOICES", value: 4 },
        { label: "SIZE", value: "4KB" },
      ],
    },
    {
      id: "weather-mod",
      name: isVi ? "Mô-đun Khí tượng" : "Weather Module",
      rarity: "rare",
      category: isVi ? "Ứng dụng" : "App",
      icon: <CloudIcon size={20} />,
      description: isVi
        ? "Điều phối mưa, tuyết, hoa anh đào và ánh sáng 24 giờ."
        : "Drives rain, snow, sakura drift, and continuous 24h daylight.",
      stats: [
        { label: "MODES", value: 5 },
        { label: "CYCLE", value: "24H" },
      ],
    },
    {
      id: "shell-bin",
      name: "nibble-shell.bin",
      rarity: "rare",
      category: isVi ? "Lệnh" : "Binary",
      icon: <CodeIcon size={20} />,
      description: isVi
        ? "Trình dòng lệnh điều khiển trực tiếp theme và hình nền."
        : "Interactive command line wired to desktop themes and wallpapers.",
      stats: [
        { label: "CMDS", value: 7 },
        { label: "HIST", value: "∞" },
      ],
    },
    {
      id: "pixel-font",
      name: "Pixelify-VI.woff2",
      rarity: "common",
      category: isVi ? "Phông chữ" : "Font",
      icon: <CpuIcon size={20} />,
      description: isVi
        ? "Phông chữ pixel sắc nét hỗ trợ đầy đủ dấu tiếng Việt."
        : "Crisp pixel display typography with full Vietnamese diacritics.",
      stats: [
        { label: "GLYPHS", value: 480 },
        { label: "LANG", value: "EN/VI" },
      ],
    },
    {
      id: "readme-txt",
      name: "README.txt",
      rarity: "common",
      category: isVi ? "Tài liệu" : "Docs",
      icon: <FolderIcon size={20} />,
      quantity: 1,
      description: isVi
        ? "Hướng dẫn nhanh: kéo thanh giờ ở trên hoặc gõ 'help' trong Terminal."
        : "Quick tip: scrub the wallpaper hour above or type 'help' in Terminal.",
      stats: [
        { label: "LINES", value: 42 },
        { label: "REV", value: "8.0" },
      ],
    },
  ];
}

function formatHourClock(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  const hh = Math.floor(normalized);
  const mm = Math.floor((normalized - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function isThemeName(value: string): value is NibbleTheme {
  return (NIBBLE_THEMES as readonly string[]).includes(value);
}

function isSceneKind(value: string): value is PixelSceneKind {
  return (SCENE_OPTIONS as readonly string[]).includes(value);
}

function isWeatherKind(value: string): value is PixelWeatherKind {
  return (WEATHER_OPTIONS as readonly string[]).includes(value);
}

function getAppIcon(appId: OsAppId, size = 16): React.ReactNode {
  switch (appId) {
    case "terminal":
      return <TerminalIcon size={size} />;
    case "player":
      return <MusicIcon size={size} />;
    case "weather":
      return <SunIcon size={size} />;
    case "files":
    default:
      return <FolderOpenIcon size={size} />;
  }
}

const WINDOW_WIDTH_CLASSES: Record<OsAppId, string> = {
  terminal: "md:w-[min(500px,45%)]",
  player: "md:w-[min(390px,38%)]",
  weather: "md:w-[320px]",
  files: "md:w-[min(540px,52%)]",
};

const WINDOW_DEFAULT_POS_CLASSES: Record<OsAppId, string> = {
  terminal: "md:left-24 md:top-5",
  player: "md:right-4 md:top-6",
  weather: "md:right-10 md:bottom-20",
  files: "md:left-24 md:bottom-20",
};

interface WindowPosition {
  x: number;
  y: number;
}

interface ActiveWindowDrag {
  appId: OsAppId;
  pointerId: number;
  startClientX: number;
  startClientY: number;
  originX: number;
  originY: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

function clampOsCoord(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(max, Math.max(min, value));
}

function buildInitialWindowOrder(initialOpenApps: OsAppId[]): OsAppId[] {
  const first = initialOpenApps[0];
  if (!first || !APP_ORDER.includes(first)) return [...APP_ORDER];
  return [...APP_ORDER.filter((id) => id !== first), first];
}

/**
 * Full-app Retro Pixel OS Desktop template with a 64-BIT animated wallpaper,
 * toggleable PixelWindow apps, top OS status bar, Control Center popover, and ArcadeDock taskbar.
 */
export function TemplateOsDesktop({
  locale = "en",
  initialScene = "cottage",
  initialWeather = "sunny",
  initialHour = 17.8,
  initialOpenApps = ["terminal", "player"],
  className,
  ...rest
}: TemplateOsDesktopProps) {
  const { theme, mode, setTheme, playSound } = useNibble();
  const t = COPY[locale];

  const [scene, setScene] = React.useState<PixelSceneKind>(initialScene);
  const [weather, setWeather] = React.useState<PixelWeatherKind>(initialWeather);
  const [hour, setHour] = React.useState<number>(initialHour);
  const [openApps, setOpenApps] = React.useState<OsAppId[]>(() =>
    initialOpenApps.length > 0 ? [...initialOpenApps] : [],
  );
  const [minimizedApps, setMinimizedApps] = React.useState<OsAppId[]>([]);
  const [activeApp, setActiveApp] = React.useState<OsAppId | null>(
    initialOpenApps[0] ?? null,
  );
  const [windowOrder, setWindowOrder] = React.useState<OsAppId[]>(() =>
    buildInitialWindowOrder(initialOpenApps),
  );
  const [windowPositions, setWindowPositions] = React.useState<
    Partial<Record<OsAppId, WindowPosition>>
  >({});
  const [draggingApp, setDraggingApp] = React.useState<OsAppId | null>(null);
  const [controlOpen, setControlOpen] = React.useState(false);
  const [brightness, setBrightness] = React.useState(100);
  const [desktopVolume, setDesktopVolume] = React.useState(72);
  const [terminalSession, setTerminalSession] = React.useState<{
    key: number;
    lines: RetroTerminalLine[];
  }>(() => ({
    key: 0,
    lines: COPY[locale].terminalBoot,
  }));

  const desktopRef = React.useRef<HTMLDivElement | null>(null);
  const windowsAreaRef = React.useRef<HTMLDivElement | null>(null);
  const windowRefs = React.useRef<Partial<Record<OsAppId, HTMLDivElement | null>>>(
    {},
  );
  const dragRef = React.useRef<ActiveWindowDrag | null>(null);

  const desktopFiles = React.useMemo(() => buildDesktopFiles(locale), [locale]);

  const raiseWindow = React.useCallback((appId: OsAppId) => {
    setWindowOrder((prev) => {
      if (prev[prev.length - 1] === appId) return prev;
      return [...prev.filter((id) => id !== appId), appId];
    });
    setActiveApp(appId);
  }, []);

  const bringToFront = (appId: OsAppId) => {
    setOpenApps((prev) => (prev.includes(appId) ? prev : [...prev, appId]));
    setMinimizedApps((prev) => prev.filter((id) => id !== appId));
    raiseWindow(appId);
  };

  const handleResetLayout = () => {
    playSound("toggle");
    setWindowPositions({});
    setWindowOrder(buildInitialWindowOrder(openApps));
    if (openApps.length > 0 && (!activeApp || !openApps.includes(activeApp))) {
      setActiveApp(openApps[0]);
    }
  };

  const handleWindowDragStart = (
    appId: OsAppId,
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    raiseWindow(appId);

    if (typeof window !== "undefined" && window.innerWidth < 768) return;

    const desktopEl = desktopRef.current;
    const areaEl = windowsAreaRef.current;
    const winEl = windowRefs.current[appId];
    if (!desktopEl || !areaEl || !winEl) return;

    const desktopRect = desktopEl.getBoundingClientRect();
    const areaRect = areaEl.getBoundingClientRect();
    const winRect = winEl.getBoundingClientRect();
    const titleBarEl = winEl.querySelector<HTMLElement>(
      '[data-slot="window-titlebar"]',
    );
    const titleBarHeight = Math.max(
      36,
      titleBarEl?.getBoundingClientRect().height ?? 40,
    );

    const originX = winRect.left - areaRect.left;
    const originY = winRect.top - areaRect.top;
    const minX = desktopRect.left - areaRect.left;
    const maxX = Math.max(
      minX,
      desktopRect.right - areaRect.left - winRect.width,
    );
    const minY = Math.max(0, desktopRect.top - areaRect.top);
    const maxY = Math.max(
      minY,
      desktopRect.bottom - areaRect.top - titleBarHeight - 8,
    );

    event.preventDefault();
    dragRef.current = {
      appId,
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      originX,
      originY,
      minX,
      maxX,
      minY,
      maxY,
    };
    setDraggingApp(appId);
  };

  React.useEffect(() => {
    if (!draggingApp) return;

    const handlePointerMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;

      const nextX = Math.round(
        clampOsCoord(
          drag.originX + (event.clientX - drag.startClientX),
          drag.minX,
          drag.maxX,
        ),
      );
      const nextY = Math.round(
        clampOsCoord(
          drag.originY + (event.clientY - drag.startClientY),
          drag.minY,
          drag.maxY,
        ),
      );

      setWindowPositions((prev) => {
        const curr = prev[drag.appId];
        if (curr && curr.x === nextX && curr.y === nextY) return prev;
        return { ...prev, [drag.appId]: { x: nextX, y: nextY } };
      });
    };

    const handlePointerUp = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      dragRef.current = null;
      setDraggingApp(null);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [draggingApp]);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    if (Object.keys(windowPositions).length === 0) return;

    const handleResize = () => {
      if (window.innerWidth < 768) return;
      const desktopEl = desktopRef.current;
      const areaEl = windowsAreaRef.current;
      if (!desktopEl || !areaEl) return;

      const desktopRect = desktopEl.getBoundingClientRect();
      const areaRect = areaEl.getBoundingClientRect();

      setWindowPositions((prev) => {
        let changed = false;
        const next: Partial<Record<OsAppId, WindowPosition>> = { ...prev };
        for (const id of Object.keys(prev) as OsAppId[]) {
          const curr = prev[id];
          const winEl = windowRefs.current[id];
          if (!curr || !winEl) continue;
          const winRect = winEl.getBoundingClientRect();
          const titleBarEl = winEl.querySelector<HTMLElement>(
            '[data-slot="window-titlebar"]',
          );
          const titleBarHeight = Math.max(
            36,
            titleBarEl?.getBoundingClientRect().height ?? 40,
          );
          const minX = desktopRect.left - areaRect.left;
          const maxX = Math.max(
            minX,
            desktopRect.right - areaRect.left - winRect.width,
          );
          const minY = Math.max(0, desktopRect.top - areaRect.top);
          const maxY = Math.max(
            minY,
            desktopRect.bottom - areaRect.top - titleBarHeight - 8,
          );
          const clampedX = Math.round(clampOsCoord(curr.x, minX, maxX));
          const clampedY = Math.round(clampOsCoord(curr.y, minY, maxY));
          if (clampedX !== curr.x || clampedY !== curr.y) {
            next[id] = { x: clampedX, y: clampedY };
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [windowPositions]);

  const handleDockToggle = (appId: OsAppId) => {
    const isOpen = openApps.includes(appId);
    const isMin = minimizedApps.includes(appId);
    if (!isOpen) {
      playSound("open");
      bringToFront(appId);
      return;
    }
    if (isMin || activeApp !== appId) {
      playSound("confirm");
      bringToFront(appId);
      return;
    }
    playSound("close");
    setMinimizedApps((prev) => (prev.includes(appId) ? prev : [...prev, appId]));
    const nextFocus = openApps.find(
      (id) => id !== appId && !minimizedApps.includes(id),
    );
    setActiveApp(nextFocus ?? null);
  };

  const handleCloseApp = (appId: OsAppId) => {
    playSound("close");
    const nextOpen = openApps.filter((id) => id !== appId);
    const nextMin = minimizedApps.filter((id) => id !== appId);
    setOpenApps(nextOpen);
    setMinimizedApps(nextMin);
    if (activeApp === appId) {
      const nextVisible = [...windowOrder]
        .reverse()
        .find((id) => nextOpen.includes(id) && !nextMin.includes(id));
      setActiveApp(nextVisible ?? nextOpen[0] ?? null);
    }
  };

  const handleSceneChange = (nextScene: PixelSceneKind) => {
    playSound("toggle");
    setScene(nextScene);
  };

  const handleHourPreset = (nextHour: number) => {
    playSound("blip");
    setHour(nextHour);
  };

  const handleTerminalCommand = (raw: string): string | string[] | void => {
    const [cmdRaw = "", ...args] = raw.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = args[0]?.toLowerCase();

    if (cmd === "clear") {
      setTerminalSession((prev) => ({ key: prev.key + 1, lines: [] }));
      return;
    }
    if (cmd === "help") return t.cmdHelp;
    if (cmd === "ls") return t.cmdLs;
    if (cmd === "whoami") return t.cmdWhoami;
    if (cmd === "theme") {
      if (!arg) return t.cmdThemeNow(theme, mode);
      if (isThemeName(arg)) {
        setTheme(arg);
        return t.cmdThemeSet(arg);
      }
      return t.cmdThemeBad(arg);
    }
    if (cmd === "weather") {
      if (!arg) return t.cmdWeatherNow(weather);
      if (isWeatherKind(arg)) {
        setWeather(arg);
        return t.cmdWeatherSet(arg);
      }
      return t.cmdWeatherBad(arg);
    }
    if (cmd === "scene") {
      if (!arg) return t.cmdSceneNow(scene);
      if (isSceneKind(arg)) {
        setScene(arg);
        return t.cmdSceneSet(arg);
      }
      return t.cmdSceneBad(arg);
    }
    return t.cmdUnknown(cmdRaw);
  };

  const visibleApps = openApps.filter((id) => !minimizedApps.includes(id));
  const activeMobileApp: OsAppId | null =
    activeApp && openApps.includes(activeApp)
      ? activeApp
      : (visibleApps[0] ?? openApps[0] ?? null);

  const dockItems: ArcadeDockItem[] = [
    ...APP_ORDER.map((id) => {
      const isOpen = openApps.includes(id);
      return {
        id,
        label: t.apps[id].label,
        icon: getAppIcon(id, 18),
        badge: isOpen && activeApp !== id ? "•" : undefined,
      };
    }),
    {
      id: "control",
      label: t.controlCenter,
      icon: <SettingsIcon size={18} />,
    },
  ];

  const handleDockSelect = (item: ArcadeDockItem) => {
    if (item.id === "control") {
      playSound("toggle");
      setControlOpen((prev) => !prev);
      return;
    }
    handleDockToggle(item.id as OsAppId);
  };

  const activeWeatherWorldMap: Record<
    PixelWeatherKind,
    "sunny" | "rain" | "snow" | "storm"
  > = {
    sunny: "sunny",
    sakura: "sunny",
    night: "sunny",
    rain: "rain",
    snow: "snow",
    storm: "storm",
  };

  const renderAppContent = (appId: OsAppId) => {
    switch (appId) {
      case "terminal":
        return (
          <RetroTerminal
            key={terminalSession.key}
            title="nibble@os:~"
            initialLines={terminalSession.lines}
            onCommand={handleTerminalCommand}
            className="border-0 shadow-none"
          />
        );
      case "player":
        return (
          <PixelPlayer
            title={locale === "vi" ? "MÁY NGHE NHẠC 8-BIT" : "8-BIT CHIPTUNE"}
            defaultVolume={desktopVolume / 100}
            bars={12}
            showTrackList
            className="border-0 shadow-none"
          />
        );
      case "weather":
        return (
          <div className="flex justify-center">
            <PixelWeatherWorld
              hour={hour}
              onHourChange={setHour}
              weather={activeWeatherWorldMap[weather]}
              locale={locale}
              location={locale === "vi" ? "Thung lũng Pixel" : "Pixel Valley"}
              showWorldSwitcher={false}
              className="w-full max-w-[290px]"
            />
          </div>
        );
      case "files":
      default:
        return (
          <InventoryGrid
            title={t.filesTitle}
            items={desktopFiles}
            columns={4}
            totalSlots={8}
            filterable
            defaultSelectedId="kernel-bayer"
            className="border-0 shadow-none"
          />
        );
    }
  };

  const brightnessFactor = Math.max(0.55, Math.min(1.08, brightness / 100));

  return (
    <div
      data-nibble-block="template-os-desktop"
      data-scene={scene}
      data-weather={weather}
      data-hour={hour.toFixed(1)}
      className={cn(
        "nb-frame flex w-full min-w-0 flex-col overflow-hidden bg-[var(--nb-bg)] text-[var(--nb-fg)]",
        className,
      )}
      {...rest}
    >
      {/* Top OS Status Bar */}
      <header className="relative z-30 flex flex-wrap items-center justify-between gap-2 border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface)] px-2.5 py-2 text-xs sm:px-3">
        {/* OS Brand */}
        <div className="flex shrink-0 items-center gap-2">
          <span className="nb-surface inline-flex h-6 w-6 items-center justify-center bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]">
            <SparklesIcon size={13} aria-hidden="true" />
          </span>
          <span className="nb-font-display text-sm font-bold tracking-wider">
            {t.osName}
          </span>
          <span className="hidden border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5 nb-font-mono text-[10px] font-bold sm:inline-block">
            64-BIT
          </span>
        </div>

        {/* Scene Switcher + Lighting Controls */}
        <div className="flex w-full flex-wrap items-center gap-1.5 md:w-auto md:justify-center">
          <div
            role="group"
            aria-label={t.sceneGroup}
            className="flex flex-wrap items-center gap-1"
          >
            {SCENE_OPTIONS.map((opt) => {
              const active = scene === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSceneChange(opt)}
                  className={cn(
                    "nb-surface nb-interactive px-2 py-1 nb-font-display text-[11px] font-bold leading-snug",
                    active
                      ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                  )}
                >
                  {SCENE_LABELS[opt][locale]}
                </button>
              );
            })}
          </div>

          <span
            aria-hidden="true"
            className="hidden h-4 w-[2px] bg-[var(--nb-border)] opacity-35 sm:inline-block"
          />

          <div
            role="group"
            aria-label={t.timeGroup}
            className="flex flex-wrap items-center gap-1"
          >
            {TIME_PRESETS.map((preset) => {
              const isNear = Math.abs(hour - preset.hour) < 1.2;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isNear}
                  onClick={() => handleHourPreset(preset.hour)}
                  className={cn(
                    "nb-surface nb-interactive px-1.5 py-1 nb-font-mono text-[10px] font-bold leading-snug",
                    isNear
                      ? "bg-[var(--nb-fg)] text-[var(--nb-bg)]"
                      : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                  )}
                >
                  {preset[locale]}
                </button>
              );
            })}
            <label className="hidden items-center gap-1.5 pl-1 lg:inline-flex">
              <span className="sr-only">{t.lightLabel}</span>
              <input
                type="range"
                min={0}
                max={23.9}
                step={0.2}
                value={hour}
                aria-label={t.lightLabel}
                onChange={(e) => setHour(Number(e.target.value))}
                className="h-2 w-20 cursor-pointer accent-[var(--nb-accent)]"
              />
            </label>
          </div>
        </div>

        {/* Clock, Reset Layout & Quick Control Center */}
        <div className="flex shrink-0 items-center gap-1.5">
          <span
            data-slot="os-clock"
            className="nb-inset inline-flex items-center gap-1 bg-[var(--nb-surface-alt)] px-2 py-0.5 nb-font-mono text-[11px] font-bold tabular-nums"
          >
            <ClockIcon size={12} aria-hidden="true" />
            <span>{formatHourClock(hour)}</span>
          </span>
          <button
            type="button"
            data-slot="reset-layout-btn"
            aria-label={t.resetLayout}
            title={t.resetLayout}
            onClick={handleResetLayout}
            className="nb-surface nb-interactive inline-flex items-center gap-1 bg-[var(--nb-surface-alt)] px-2 py-0.5 nb-font-display text-[11px] font-bold text-[var(--nb-fg)]"
          >
            <RefreshIcon size={12} aria-hidden="true" />
            <span className="hidden sm:inline">{t.resetLayout}</span>
          </button>
          <button
            type="button"
            aria-expanded={controlOpen}
            aria-label={t.controlCenter}
            onClick={() => {
              playSound("toggle");
              setControlOpen((prev) => !prev);
            }}
            className={cn(
              "nb-surface nb-interactive inline-flex items-center gap-1 px-2 py-0.5 nb-font-display text-[11px] font-bold",
              controlOpen
                ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
            )}
          >
            <SettingsIcon size={12} aria-hidden="true" />
            <span className="hidden sm:inline">{t.controlCenter}</span>
          </button>
        </div>
      </header>

      {/* Main Living Desktop Canvas */}
      <div
        ref={desktopRef}
        data-slot="os-desktop-canvas"
        className={cn(
          "relative flex min-h-[540px] w-full flex-col justify-between overflow-hidden md:h-[680px]",
          draggingApp && "select-none",
        )}
        style={{ filter: `brightness(${brightnessFactor})` }}
      >
        {/* 64-BIT Animated Wallpaper Layer (aspect-preserving cover) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0b1024]"
        >
          <PixelScene
            scene={scene}
            weather={weather}
            hour={hour}
            bitDepth="64bit"
            animated
            className="border-0"
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              minWidth: "100%",
              minHeight: "100%",
              width: "auto",
              height: "100%",
              aspectRatio: "16 / 9",
              border: 0,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/15" />
        </div>

        {/* Control Center Popover */}
        {controlOpen && (
          <div
            data-slot="control-center-popover"
            className="absolute right-3 top-3 z-40 w-[min(290px,calc(100%-1.5rem))]"
          >
            <PixelControlCenter
              title={t.controlTitle}
              brightness={brightness}
              onBrightnessChange={setBrightness}
              volume={desktopVolume}
              onVolumeChange={setDesktopVolume}
            />
          </div>
        )}

        {/* Desktop Subtle Corner Label */}
        <div className="pointer-events-none relative z-10 hidden items-center justify-between px-4 pt-2 md:flex">
          <span className="border border-white/25 bg-black/45 px-2 py-0.5 nb-font-mono text-[10px] font-bold tracking-wider text-white/95">
            {t.desktopHint} · {SCENE_LABELS[scene][locale].toUpperCase()}
          </span>
          <span className="border border-white/25 bg-black/45 px-2 py-0.5 nb-font-mono text-[10px] font-bold tracking-wider text-white/95">
            {t.statusApps(openApps.length)} · {theme.toUpperCase()}
          </span>
        </div>

        {/* Unified Responsive Windows Area (single mount per app for shared audio/shell state) */}
        <div
          ref={windowsAreaRef}
          data-slot="os-windows-area"
          className="relative z-10 flex flex-1 flex-col gap-2.5 p-2.5 pb-4 md:block md:p-0"
        >
          {/* Mobile Tab Bar for Open Apps (< md) */}
          {openApps.length > 0 && (
            <div
              role="tablist"
              aria-label={t.dockLabel}
              className="flex flex-wrap gap-1.5 md:hidden"
            >
              {openApps.map((appId) => {
                const selected = activeMobileApp === appId;
                return (
                  <button
                    key={appId}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => bringToFront(appId)}
                    className={cn(
                      "nb-surface nb-interactive inline-flex items-center gap-1 px-2 py-1 nb-font-display text-[11px] font-bold",
                      selected
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "bg-[var(--nb-surface)]/95 text-[var(--nb-fg)]",
                    )}
                  >
                    {getAppIcon(appId, 12)}
                    <span>{t.apps[appId].label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Quick Desktop Shortcut Icons on Top-Left (>= md, clear of all windows) */}
          <div className="absolute left-4 top-5 z-10 hidden flex-col gap-2 md:flex">
            {APP_ORDER.map((appId) => (
              <button
                key={appId}
                type="button"
                onClick={() => bringToFront(appId)}
                className="nb-interactive flex w-16 flex-col items-center gap-1 border border-white/30 bg-black/50 p-1.5 text-white backdrop-blur-[1px] hover:bg-black/75"
              >
                {getAppIcon(appId, 16)}
                <span className="w-full truncate text-center nb-font-mono text-[9px] font-bold leading-snug">
                  {t.apps[appId].label}
                </span>
              </button>
            ))}
          </div>

          {APP_ORDER.map((appId) => {
            const isOpen = openApps.includes(appId);
            if (!isOpen) return null;
            const isMin = minimizedApps.includes(appId);
            const isActive = activeApp === appId;
            const isMobileSelected = activeMobileApp === appId;
            const pos = windowPositions[appId];
            const zIndex = 20 + Math.max(0, windowOrder.indexOf(appId));
            const isDragging = draggingApp === appId;
            const windowStyle: React.CSSProperties = {
              zIndex,
              ...(pos
                ? ({
                    "--os-win-x": `${pos.x}px`,
                    "--os-win-y": `${pos.y}px`,
                  } as React.CSSProperties)
                : {}),
            };

            return (
              <div
                key={appId}
                ref={(node) => {
                  windowRefs.current[appId] = node;
                }}
                data-slot="os-window"
                data-app-id={appId}
                data-active={isActive ? "true" : "false"}
                data-dragging={isDragging ? "true" : "false"}
                data-z-index={zIndex}
                data-pos-x={pos ? pos.x : undefined}
                data-pos-y={pos ? pos.y : undefined}
                onPointerDown={() => raiseWindow(appId)}
                style={windowStyle}
                className={cn(
                  "relative w-full min-w-0 md:absolute",
                  !isDragging && "transition-opacity",
                  WINDOW_WIDTH_CLASSES[appId],
                  pos
                    ? "md:left-[var(--os-win-x)] md:top-[var(--os-win-y)]"
                    : WINDOW_DEFAULT_POS_CLASSES[appId],
                  isMin
                    ? "hidden"
                    : isMobileSelected
                      ? "block"
                      : "hidden md:block",
                )}
              >
                <PixelWindow
                  title={t.apps[appId].title}
                  icon={getAppIcon(appId, 14)}
                  maximizable={false}
                  draggableTitleBar
                  onTitleBarPointerDown={(e) => handleWindowDragStart(appId, e)}
                  onClose={() => handleCloseApp(appId)}
                  statusBar={
                    <>
                      <span className="nb-font-mono text-[10px]">
                        {t.statusReady}
                      </span>
                      <span className="nb-font-mono text-[10px] uppercase">
                        {appId} · {theme}
                      </span>
                    </>
                  }
                  className={cn(
                    "w-full min-w-0 md:max-h-[470px]",
                    appId !== "weather" && "[&>[data-slot=window-body]]:p-0",
                    isActive
                      ? "ring-2 ring-[var(--nb-accent)]"
                      : "opacity-95",
                  )}
                >
                  <div className="w-full min-w-0 overflow-x-auto md:max-h-[370px] md:overflow-auto">
                    {renderAppContent(appId)}
                  </div>
                </PixelWindow>
              </div>
            );
          })}

          {visibleApps.length === 0 && (
            <div className="flex h-full min-h-[240px] items-center justify-center p-4 md:p-6">
              <div className="nb-frame w-full max-w-sm bg-[var(--nb-surface)]/95 px-5 py-4 text-center">
                <p className="nb-font-display text-base font-bold">
                  {t.emptyDesktopTitle}
                </p>
                <p className="mt-1 text-xs text-[var(--nb-muted)]">
                  {t.emptyDesktopHint}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Bottom ArcadeDock Taskbar */}
        <div className="relative z-30 flex justify-center px-2 pb-2.5">
          <ArcadeDock
            items={dockItems}
            activeId={controlOpen ? "control" : (activeApp ?? undefined)}
            onSelect={handleDockSelect}
            magnification
            position="inline"
            ariaLabel={t.dockLabel}
            className="max-w-full overflow-x-auto bg-[var(--nb-surface)]/95"
          />
        </div>
      </div>
    </div>
  );
}
