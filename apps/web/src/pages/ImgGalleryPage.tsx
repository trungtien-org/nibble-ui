import * as React from "react";
import {
  Badge,
  Button,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CodeIcon,
  Dialog,
  DialogBackdrop,
  DialogDescription,
  DialogPopup,
  DialogPortal,
  DialogTitle,
  DownloadIcon,
  ExternalLinkIcon,
  ImageIcon,
  PauseIcon,
  PlayIcon,
  PixelCelestialCard,
  PixelGardenCard,
  PixelIsometricWeather,
  PixelPainting,
  PixelPondTerrarium,
  PixelPondTerrariumCanvas,
  PixelScene,
  PixelScenicCanvas,
  PIXEL_STAMP_CATALOG,
  PixelSeaTown,
  PixelSeaTownCanvas,
  PixelTreeCard,
  PixelWeather,
  PixelWeatherWorld,
  SearchIcon,
  type PixelBitDepth,
  useNibble,
} from "nibble-ui";
import {
  IMG_GALLERY_ASPECT_FACTOR,
  IMG_GALLERY_CATEGORIES,
  IMG_GALLERY_ITEMS,
  countImgGalleryByFilter,
  getImgGalleryAspect,
  type ImgGalleryAspect,
  type ImgGalleryFilter,
  type ImgGalleryItem,
} from "../data/img-gallery";
import { StampAssetBoard } from "../components/StampAssetBoard";
import { useI18n } from "../i18n";
import { copyToClipboard } from "../lib/copy";
import { Link } from "../lib/router";
import {
  WALLPAPER_PRESETS,
  downloadWallpaperPng,
  resolveWallpaperSize,
  type WallpaperFitMode,
  type WallpaperPreset,
} from "../lib/wallpaper-export";

const BIT_DEPTHS: readonly PixelBitDepth[] = ["8bit", "16bit", "32bit", "64bit"];
const WALL_BIT_DEPTHS: readonly PixelBitDepth[] = ["64bit", "32bit"];
const INITIAL_VISIBLE_COUNT = 20;
const LOAD_MORE_STEP = 16;
const LAZY_VIEWPORT_ROOT_MARGIN = "160px";
const INFINITE_SCROLL_ROOT_MARGIN = "420px";
const COLUMN_GAP_WEIGHT = 0.04;

function formatBitLabel(depth: PixelBitDepth): string {
  return depth.replace("bit", "-BIT").toUpperCase();
}

const ASPECT_CLASS_MAP: Record<ImgGalleryAspect, string> = {
  "16/9": "aspect-video",
  "16/10": "aspect-[16/10]",
  "4/3": "aspect-[4/3]",
  "1/1": "aspect-square",
  "4/5": "aspect-[4/5]",
  "3/4": "aspect-[3/4]",
};

function getAspectClass(item: ImgGalleryItem): string {
  return ASPECT_CLASS_MAP[getImgGalleryAspect(item)];
}

function getResponsiveColumnCount(): number {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return 4;
  }
  if (window.matchMedia("(min-width: 1280px)").matches) return 4;
  if (window.matchMedia("(min-width: 1024px)").matches) return 3;
  if (window.matchMedia("(min-width: 640px)").matches) return 2;
  return 1;
}

function useMasonryColumns(): number {
  const [colCount, setColCount] = React.useState<number>(getResponsiveColumnCount);

  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const queries = [
      window.matchMedia("(min-width: 1280px)"),
      window.matchMedia("(min-width: 1024px)"),
      window.matchMedia("(min-width: 640px)"),
    ];
    const update = () => setColCount(getResponsiveColumnCount());
    update();
    queries.forEach((mq) => mq.addEventListener("change", update));
    return () => queries.forEach((mq) => mq.removeEventListener("change", update));
  }, []);

  return colCount;
}

/**
 * Distribute items across masonry columns using shortest-column placement so
 * featured artworks stay on the very top row while subsequent tiles interlock
 * naturally without CSS multi-column vertical-first ordering.
 */
function distributeMasonryColumns(
  items: readonly ImgGalleryItem[],
  columnCount: number,
): ImgGalleryItem[][] {
  const safeCount = Math.max(1, columnCount);
  const columns: ImgGalleryItem[][] = Array.from({ length: safeCount }, () => []);
  const heights = new Array<number>(safeCount).fill(0);

  for (const item of items) {
    let targetCol = 0;
    let minHeight = heights[0] ?? 0;
    for (let i = 1; i < safeCount; i++) {
      const h = heights[i] ?? 0;
      if (h < minHeight - 0.0001) {
        minHeight = h;
        targetCol = i;
      }
    }
    columns[targetCol]!.push(item);
    heights[targetCol] =
      (heights[targetCol] ?? 0) +
      IMG_GALLERY_ASPECT_FACTOR[getImgGalleryAspect(item)] +
      COLUMN_GAP_WEIGHT;
  }

  return columns;
}

interface ViewportLazyArtCardProps {
  aspectClass: string;
  children: (isInView: boolean) => React.ReactNode;
}

function ViewportLazyArtCard({ aspectClass, children }: ViewportLazyArtCardProps) {
  const hostRef = React.useRef<HTMLDivElement | null>(null);
  const [hasEntered, setHasEntered] = React.useState(
    () => typeof IntersectionObserver === "undefined",
  );
  const [isInView, setIsInView] = React.useState(
    () => typeof IntersectionObserver === "undefined",
  );

  React.useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        const intersecting = entry.isIntersecting;
        setIsInView(intersecting);
        if (intersecting) {
          setHasEntered(true);
        }
      },
      { rootMargin: LAZY_VIEWPORT_ROOT_MARGIN },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={hostRef}
      className={`relative w-full overflow-hidden bg-[var(--nb-screen-bg)] ${aspectClass} [&_canvas]:block [&_canvas]:h-full [&_canvas]:w-full [&_canvas]:object-cover [&_canvas]:[image-rendering:crisp-edges] [&_canvas]:[image-rendering:pixelated]`}
    >
      {hasEntered ? (
        children(isInView)
      ) : (
        <div aria-hidden="true" className="h-full w-full bg-[var(--nb-screen-bg)]/95" />
      )}
    </div>
  );
}

function renderArtworkPreview(
  item: ImgGalleryItem,
  bitDepth: PixelBitDepth,
  animated: boolean,
  locale: "en" | "vi",
): React.ReactNode {
  const { descriptor } = item;

  switch (descriptor.kind) {
    case "terrarium":
      return (
        <PixelPondTerrariumCanvas
          bitDepth={bitDepth}
          timeOfDay={descriptor.timeOfDay}
          animated={animated}
          interactive={false}
          locale={locale}
          title={item.title[locale]}
          className="h-full w-full [&_canvas]:aspect-auto [&_canvas]:h-full [&_canvas]:w-full [&_canvas]:object-cover"
        />
      );
    case "seatown":
      return (
        <PixelSeaTownCanvas
          styleTheme={descriptor.styleTheme}
          timeOfDay={descriptor.timeOfDay}
          bitDepth={bitDepth}
          animated={animated}
          interactive={false}
          locale={locale}
          title={item.title[locale]}
          className="h-full w-full [&_canvas]:aspect-auto [&_canvas]:h-full [&_canvas]:w-full [&_canvas]:object-cover"
        />
      );
    case "scenic":
      return (
        <PixelScenicCanvas
          variant={descriptor.variant}
          bitDepth={bitDepth}
          animated={animated}
          className="h-full w-full [&_canvas]:h-full [&_canvas]:w-full [&_canvas]:object-cover"
        />
      );
    case "painting":
      return (
        <PixelPainting
          scene={descriptor.scene}
          bitDepth={bitDepth}
          framed={false}
          interactiveSwitcher={false}
          animated={animated}
          locale={locale}
          className="h-full w-full max-w-none gap-0 border-0 [&_canvas]:h-full [&_canvas]:w-full [&_canvas]:object-cover [&_figcaption]:hidden [&>div]:h-full [&>div]:border-0 [&>div]:p-0 [&>div]:shadow-none [&>div>div]:h-full [&>div>div]:border-0 [&>div>div]:p-0 [&>div>div]:shadow-none [&>div>div>div]:aspect-auto [&>div>div>div]:h-full"
        />
      );
    case "living-weather":
      return (
        <PixelWeatherWorld
          defaultHour={descriptor.defaultHour}
          weather={descriptor.weather}
          bitDepth={bitDepth}
          locale={locale}
          location={descriptor.location[locale]}
          showWorldSwitcher={false}
          showScrubber={false}
          animated={animated}
          className="h-full w-full max-w-none border-0 shadow-none [&>div]:aspect-auto [&>div]:h-full [&>div>div]:hidden [&_canvas]:h-full [&_canvas]:w-full [&_canvas]:object-cover"
        />
      );
    case "living-tree":
      return (
        <PixelTreeCard
          defaultHour={descriptor.defaultHour}
          season={descriptor.season}
          bitDepth={bitDepth}
          locale={locale}
          location={descriptor.location[locale]}
          showWorldSwitcher={false}
          showScrubber={false}
          animated={animated}
          className="h-full w-full max-w-none border-0 shadow-none [&>div]:aspect-auto [&>div]:h-full [&>div>div]:hidden [&_canvas]:h-full [&_canvas]:w-full [&_canvas]:object-cover"
        />
      );
    case "living-celestial":
      return (
        <PixelCelestialCard
          defaultHour={descriptor.defaultHour}
          bitDepth={bitDepth}
          locale={locale}
          location={descriptor.location[locale]}
          showWorldSwitcher={false}
          showScrubber={false}
          animated={animated}
          className="h-full w-full max-w-none border-0 shadow-none [&>div]:aspect-auto [&>div]:h-full [&>div>div]:hidden [&_canvas]:h-full [&_canvas]:w-full [&_canvas]:object-cover"
        />
      );
    case "living-garden":
      return (
        <PixelGardenCard
          defaultHour={descriptor.defaultHour}
          season={descriptor.season}
          bitDepth={bitDepth}
          locale={locale}
          location={descriptor.location[locale]}
          showWorldSwitcher={false}
          showScrubber={false}
          animated={animated}
          className="h-full w-full max-w-none border-0 shadow-none [&>div]:aspect-auto [&>div]:h-full [&>div>div]:hidden [&_canvas]:h-full [&_canvas]:w-full [&_canvas]:object-cover"
        />
      );
    case "scene":
      return (
        <PixelScene
          scene={descriptor.scene}
          weather={descriptor.weather}
          timeOfDay={descriptor.timeOfDay}
          bitDepth={bitDepth}
          animated={animated}
          className="h-full w-full border-0 [&_canvas]:h-full [&_canvas]:w-full [&_canvas]:object-cover"
          style={{ aspectRatio: "auto" }}
        />
      );
    case "isometric":
      return (
        <PixelIsometricWeather
          condition={descriptor.condition}
          bitDepth={bitDepth}
          animated={animated}
          interactive={false}
          locale={locale}
          className="h-full w-full max-w-none border-0 shadow-none [&>div:first-child]:aspect-auto [&>div:first-child]:h-full [&>div:first-child]:border-b-0 [&>div:first-child>div]:hidden [&>div:nth-child(2)]:hidden [&_canvas]:h-full [&_canvas]:w-full [&_canvas]:object-cover"
        />
      );
    case "weather":
      return (
        <PixelWeather
          weather={descriptor.weather}
          bitDepth={bitDepth}
          location={descriptor.location[locale]}
          temperatureC={descriptor.temperatureC}
          interactive={false}
          compact
          animated={animated}
          locale={locale}
          className="h-full w-full border-0 shadow-none [&>.nb-titlebar]:!hidden [&>div:nth-child(2)]:h-full [&>div:nth-child(2)]:min-h-0 [&>div:nth-child(2)]:border-b-0 [&>div:nth-child(2)>div]:hidden [&>div:nth-child(n+3)]:hidden [&_canvas]:h-full [&_canvas]:w-full [&_canvas]:object-cover"
        />
      );
  }
}

function renderLightboxArtwork(
  item: ImgGalleryItem,
  bitDepth: PixelBitDepth,
  onBitDepthChange: (next: PixelBitDepth) => void,
  animated: boolean,
  locale: "en" | "vi",
): React.ReactNode {
  const { descriptor } = item;

  switch (descriptor.kind) {
    case "terrarium":
      return (
        <PixelPondTerrarium
          bitDepth={bitDepth}
          onBitDepthChange={onBitDepthChange}
          defaultTimeOfDay={descriptor.timeOfDay}
          animated={animated}
          interactive
          showControls
          locale={locale}
          title={item.title[locale]}
          className="w-full"
        />
      );
    case "seatown":
      return (
        <PixelSeaTown
          defaultStyleTheme={descriptor.styleTheme}
          defaultTimeOfDay={descriptor.timeOfDay}
          bitDepth={bitDepth}
          onBitDepthChange={onBitDepthChange}
          animated={animated}
          interactive
          showControls
          locale={locale}
          title={item.title[locale]}
          className="w-full"
        />
      );
    case "scenic":
      return (
        <div className="aspect-video w-full overflow-hidden border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-screen-bg)]">
          <PixelScenicCanvas
            variant={descriptor.variant}
            bitDepth={bitDepth}
            animated={animated}
            className="h-full w-full"
          />
        </div>
      );
    case "painting":
      return (
        <div className="flex justify-center">
          <PixelPainting
            scene={descriptor.scene}
            bitDepth={bitDepth}
            framed
            interactiveSwitcher={false}
            animated={animated}
            locale={locale}
            className="w-full max-w-[920px]"
          />
        </div>
      );
    case "living-weather":
      return (
        <div className="flex justify-center bg-[var(--nb-screen-bg)]/20 p-3 sm:p-4">
          <PixelWeatherWorld
            defaultHour={descriptor.defaultHour}
            weather={descriptor.weather}
            bitDepth={bitDepth}
            locale={locale}
            location={descriptor.location[locale]}
            showWorldSwitcher={false}
            showScrubber
            animated={animated}
            className="w-full max-w-[360px]"
          />
        </div>
      );
    case "living-tree":
      return (
        <div className="flex justify-center bg-[var(--nb-screen-bg)]/20 p-3 sm:p-4">
          <PixelTreeCard
            defaultHour={descriptor.defaultHour}
            season={descriptor.season}
            bitDepth={bitDepth}
            locale={locale}
            location={descriptor.location[locale]}
            showWorldSwitcher={false}
            showScrubber
            animated={animated}
            className="w-full max-w-[360px]"
          />
        </div>
      );
    case "living-celestial":
      return (
        <div className="flex justify-center bg-[var(--nb-screen-bg)]/20 p-3 sm:p-4">
          <PixelCelestialCard
            defaultHour={descriptor.defaultHour}
            bitDepth={bitDepth}
            locale={locale}
            location={descriptor.location[locale]}
            showWorldSwitcher={false}
            showScrubber
            animated={animated}
            className="w-full max-w-[360px]"
          />
        </div>
      );
    case "living-garden":
      return (
        <div className="flex justify-center bg-[var(--nb-screen-bg)]/20 p-3 sm:p-4">
          <PixelGardenCard
            defaultHour={descriptor.defaultHour}
            season={descriptor.season}
            bitDepth={bitDepth}
            locale={locale}
            location={descriptor.location[locale]}
            showWorldSwitcher={false}
            showScrubber
            animated={animated}
            className="w-full max-w-[360px]"
          />
        </div>
      );
    case "scene":
      return (
        <PixelScene
          scene={descriptor.scene}
          weather={descriptor.weather}
          timeOfDay={descriptor.timeOfDay}
          bitDepth={bitDepth}
          animated={animated}
          className="w-full"
        />
      );
    case "isometric":
      return (
        <div className="flex justify-center">
          <PixelIsometricWeather
            condition={descriptor.condition}
            bitDepth={bitDepth}
            animated={animated}
            interactive
            locale={locale}
            className="w-full max-w-[680px]"
          />
        </div>
      );
    case "weather":
      return (
        <div className="flex justify-center">
          <PixelWeather
            weather={descriptor.weather}
            bitDepth={bitDepth}
            location={descriptor.location[locale]}
            temperatureC={descriptor.temperatureC}
            interactive
            compact={false}
            animated={animated}
            locale={locale}
            className="w-full max-w-[680px]"
          />
        </div>
      );
  }
}

export function ImgGalleryPage() {
  const { locale } = useI18n();
  const isVi = locale === "vi";
  const { reducedMotion, playSound } = useNibble();
  const columnCount = useMasonryColumns();

  const [viewMode, setViewMode] = React.useState<"wall" | "assets">("wall");
  const [activeFilter, setActiveFilter] = React.useState<ImgGalleryFilter>("all");
  const [query, setQuery] = React.useState("");
  const [bitDepth, setBitDepth] = React.useState<PixelBitDepth>("64bit");
  const [paused, setPaused] = React.useState(false);
  const [visibleCount, setVisibleCount] = React.useState(INITIAL_VISIBLE_COUNT);

  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [modalBitDepth, setModalBitDepth] = React.useState<PixelBitDepth>("64bit");
  const [modalPaused, setModalPaused] = React.useState(false);

  const [copyStatus, setCopyStatus] = React.useState<Record<string, "ok" | "err">>({});
  const [modalExportState, setModalExportState] = React.useState<"idle" | "ok" | "err">("idle");
  const [modalExportLabel, setModalExportLabel] = React.useState<string>("");
  const [wallpaperMenuOpen, setWallpaperMenuOpen] = React.useState(false);
  const [wallpaperFitMode, setWallpaperFitMode] = React.useState<WallpaperFitMode>("cover");
  const [sourceCanvasSize, setSourceCanvasSize] = React.useState<{ w: number; h: number }>({
    w: 640,
    h: 360,
  });
  const lightboxHostRef = React.useRef<HTMLDivElement>(null);
  const wallpaperPopoverRef = React.useRef<HTMLDivElement>(null);
  const loadMoreSentinelRef = React.useRef<HTMLDivElement>(null);
  const copyTimers = React.useRef<Map<string, number>>(new Map());
  const exportTimer = React.useRef<number | null>(null);

  React.useEffect(() => {
    const timers = copyTimers.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
      if (exportTimer.current !== null) window.clearTimeout(exportTimer.current);
    };
  }, []);

  const effectivelyAnimated = !paused && !reducedMotion;
  const modalAnimated = !modalPaused && !reducedMotion;

  const filteredItems = React.useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return IMG_GALLERY_ITEMS.filter((item) => {
      if (activeFilter === "new" && !item.isNew) return false;
      if (activeFilter !== "all" && activeFilter !== "new" && item.category !== activeFilter) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = [
        item.id,
        item.componentName,
        item.title.en,
        item.title.vi,
        item.subtitle.en,
        item.subtitle.vi,
        ...(item.tags ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [activeFilter, query]);

  const visibleItems = React.useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount],
  );
  const remainingCount = Math.max(0, filteredItems.length - visibleItems.length);

  const masonryColumns = React.useMemo(
    () => distributeMasonryColumns(visibleItems, columnCount),
    [visibleItems, columnCount],
  );

  // Seamless infinite scroll sentinel (falls back cleanly to "Xem thêm" button)
  React.useEffect(() => {
    if (remainingCount <= 0) return;
    const sentinel = loadMoreSentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((prev) => Math.min(filteredItems.length, prev + LOAD_MORE_STEP));
        }
      },
      { rootMargin: INFINITE_SCROLL_ROOT_MARGIN },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [remainingCount, filteredItems.length]);

  const selectedIndex = React.useMemo(
    () => (selectedId ? filteredItems.findIndex((item) => item.id === selectedId) : -1),
    [filteredItems, selectedId],
  );
  const selectedItem = React.useMemo(
    () => (selectedId ? IMG_GALLERY_ITEMS.find((item) => item.id === selectedId) ?? null : null),
    [selectedId],
  );

  const handleOpenLightbox = React.useCallback(
    (item: ImgGalleryItem) => {
      setSelectedId(item.id);
      setModalBitDepth("64bit");
      setModalPaused(paused);
      setModalExportState("idle");
      setModalExportLabel("");
      setWallpaperMenuOpen(false);
      playSound("click");
    },
    [paused, playSound],
  );

  const handleStepLightbox = React.useCallback(
    (dir: -1 | 1) => {
      if (filteredItems.length <= 1 || selectedIndex < 0) return;
      const nextIdx = (selectedIndex + dir + filteredItems.length) % filteredItems.length;
      const next = filteredItems[nextIdx];
      if (next) {
        setSelectedId(next.id);
        setModalExportState("idle");
        setModalExportLabel("");
        setWallpaperMenuOpen(false);
        playSound("blip");
      }
    },
    [filteredItems, selectedIndex, playSound],
  );

  React.useEffect(() => {
    if (!wallpaperMenuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        wallpaperPopoverRef.current &&
        !wallpaperPopoverRef.current.contains(event.target as Node)
      ) {
        setWallpaperMenuOpen(false);
      }
    };
    const onEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setWallpaperMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onEsc, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onEsc, true);
    };
  }, [wallpaperMenuOpen]);

  React.useEffect(() => {
    if (!selectedItem) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        handleStepLightbox(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        handleStepLightbox(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedItem, handleStepLightbox]);

  const handleCopyJsx = async (key: string, snippet: string) => {
    const ok = await copyToClipboard(snippet);
    setCopyStatus((prev) => ({ ...prev, [key]: ok ? "ok" : "err" }));
    if (ok) playSound("confirm");
    const prevTimer = copyTimers.current.get(key);
    if (prevTimer !== undefined) window.clearTimeout(prevTimer);
    copyTimers.current.set(
      key,
      window.setTimeout(() => {
        setCopyStatus((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
        copyTimers.current.delete(key);
      }, 2000),
    );
  };

  const findActiveLightboxCanvas = (): HTMLCanvasElement | null => {
    const candidates = Array.from(
      lightboxHostRef.current?.querySelectorAll("canvas") ?? [],
    ).filter((el) => el.width > 0 && el.height > 0);
    if (candidates.length === 0) return null;
    return candidates.reduce((largest, current) =>
      current.width * current.height > largest.width * largest.height ? current : largest,
    );
  };

  const handleToggleWallpaperMenu = () => {
    const canvas = findActiveLightboxCanvas();
    if (canvas) {
      setSourceCanvasSize({ w: canvas.width, h: canvas.height });
    }
    setWallpaperMenuOpen((prev) => !prev);
    playSound("blip");
  };

  const handleDownloadWallpaper = async (preset: WallpaperPreset) => {
    if (!selectedItem) return;
    try {
      const canvas = findActiveLightboxCanvas();
      if (!canvas) throw new Error("Canvas element not found");
      const result = await downloadWallpaperPng(
        canvas,
        selectedItem.id,
        modalBitDepth,
        preset,
        wallpaperFitMode,
      );
      setModalExportState("ok");
      setModalExportLabel(`${preset.shortLabel[locale]} ${result.width}×${result.height}`);
      setWallpaperMenuOpen(false);
      playSound("confirm");
    } catch {
      setModalExportState("err");
      setModalExportLabel("");
    }
    if (exportTimer.current !== null) window.clearTimeout(exportTimer.current);
    exportTimer.current = window.setTimeout(() => {
      setModalExportState("idle");
      setModalExportLabel("");
    }, 2400);
  };

  const handleFilterChange = (next: ImgGalleryFilter) => {
    setActiveFilter(next);
    setVisibleCount(INITIAL_VISIBLE_COUNT);
    playSound("blip");
  };

  return (
    <main className="mx-auto max-w-[100rem] px-2.5 pb-10 pt-2 sm:px-3.5 sm:pt-2.5">
      <div
        role="tablist"
        aria-label={isVi ? "Chế độ thư viện" : "Gallery mode"}
        data-gallery-mode={viewMode}
        className="mb-2 inline-flex h-8 border border-[var(--nb-border)]/35 bg-[var(--nb-surface)] p-0.5"
      >
        {(
          [
            { id: "wall" as const, vi: `Tường ảnh (${IMG_GALLERY_ITEMS.length})`, en: `Gallery (${IMG_GALLERY_ITEMS.length})` },
            { id: "assets" as const, vi: `Mảnh ghép (${PIXEL_STAMP_CATALOG.length})`, en: `Assets (${PIXEL_STAMP_CATALOG.length})` },
          ]
        ).map((mode) => {
          const active = viewMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setViewMode(mode.id);
                playSound("click");
              }}
              className={`cursor-pointer px-2.5 text-[11px] font-bold whitespace-nowrap ${
                active
                  ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                  : "text-[var(--nb-fg)]"
              }`}
            >
              {mode[locale]}
            </button>
          );
        })}
      </div>

      {/* Ultra-Compact Single-Row Control Bar */}
      {viewMode === "wall" && (
      <section
        aria-label={isVi ? "Bộ lọc thư viện ảnh động" : "Gallery filters and controls"}
        className="mb-2.5 flex flex-col gap-2 border-b border-[var(--nb-border)]/20 pb-2 lg:h-11 lg:flex-row lg:items-center lg:justify-between lg:border-b-0 lg:pb-0"
      >
        {/* Filter Pills (horizontal scroll on narrow viewports) */}
        <div
          role="tablist"
          aria-label={isVi ? "Danh mục tác phẩm" : "Artwork categories"}
          className="flex min-w-0 items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {IMG_GALLERY_CATEGORIES.map((cat) => {
            const active = activeFilter === cat.id;
            const count = countImgGalleryByFilter(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleFilterChange(cat.id)}
                className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 border px-2.5 text-[11px] font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)] ${
                  active
                    ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "border-[var(--nb-border)]/25 bg-[var(--nb-surface)] text-[var(--nb-fg)] hover:border-[var(--nb-border)]/70"
                }`}
              >
                <span>{cat.label[locale]}</span>
                {cat.id === "all" && (
                  <span className={`font-mono text-[10px] ${active ? "opacity-90" : "text-[var(--nb-muted)]"}`}>
                    ({count})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Right Compact Controls: Search + 64/32 Toggle + Pause/Play */}
        <div className="flex shrink-0 items-center gap-1.5">
          <div className="relative min-w-0 flex-1 lg:w-48 lg:flex-none">
            <SearchIcon
              size={13}
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--nb-muted)]"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setVisibleCount(INITIAL_VISIBLE_COUNT);
              }}
              placeholder={isVi ? "Tìm ảnh…" : "Search…"}
              aria-label={isVi ? "Tìm kiếm tác phẩm ảnh động" : "Search animated artworks"}
              className="h-8 w-full border border-[var(--nb-border)]/35 bg-[var(--nb-surface)] pl-8 pr-2.5 text-xs text-[var(--nb-fg)] placeholder:text-[var(--nb-muted)] focus:border-[var(--nb-border)] focus:outline-2 focus:outline-[var(--nb-accent)]"
            />
          </div>

          <div
            role="group"
            aria-label={isVi ? "Độ phân giải lưới" : "Grid resolution"}
            className="inline-flex h-8 shrink-0 border border-[var(--nb-border)]/35 bg-[var(--nb-surface)] p-0.5"
          >
            {WALL_BIT_DEPTHS.map((depth) => {
              const active = bitDepth === depth;
              return (
                <button
                  key={depth}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setBitDepth(depth);
                    playSound("click");
                  }}
                  className={`nb-font-mono cursor-pointer px-2 text-[10px] font-bold uppercase whitespace-nowrap transition-colors ${
                    active
                      ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface-alt)]"
                  }`}
                >
                  {formatBitLabel(depth)}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={paused || reducedMotion}
            disabled={reducedMotion}
            onClick={() => {
              setPaused((prev) => !prev);
              playSound("toggle");
            }}
            aria-label={
              reducedMotion
                ? isVi
                  ? "Đang tôn trọng chế độ giảm chuyển động của hệ thống"
                  : "Respecting system reduced-motion preference"
                : effectivelyAnimated
                  ? isVi
                    ? "Tạm dừng tất cả"
                    : "Pause all"
                  : isVi
                    ? "Chạy tất cả"
                    : "Play all"
            }
            title={
              reducedMotion
                ? isVi
                  ? "Đang giảm chuyển động"
                  : "Reduced motion"
                : effectivelyAnimated
                  ? isVi
                    ? "Tạm dừng"
                    : "Pause"
                  : isVi
                    ? "Chạy"
                    : "Play"
            }
            className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 border border-[var(--nb-border)]/35 px-2 text-[11px] font-bold whitespace-nowrap transition-colors hover:border-[var(--nb-border)] disabled:cursor-not-allowed disabled:opacity-65 ${
              paused || reducedMotion
                ? "bg-[var(--nb-surface-alt)] text-[var(--nb-muted)]"
                : "bg-[var(--nb-surface)] text-[var(--nb-fg)]"
            }`}
          >
            {effectivelyAnimated ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
            <span className="hidden sm:inline">
              {effectivelyAnimated ? (isVi ? "Dừng" : "Pause") : isVi ? "Chạy" : "Play"}
            </span>
          </button>
        </div>
      </section>
      )}

      {viewMode === "assets" ? (
        <StampAssetBoard locale={locale} animated={effectivelyAnimated} />
      ) : (
      <>
      {/* Pure Masonry Photo Wall */}
      {visibleItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 border border-[var(--nb-border)]/25 bg-[var(--nb-surface)] px-6 py-20 text-center">
          <ImageIcon size={30} className="text-[var(--nb-muted)]" />
          <div className="nb-font-display text-sm font-bold">
            {isVi ? "Không tìm thấy tác phẩm phù hợp" : "No matching artworks found"}
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setActiveFilter("all");
              setQuery("");
              setVisibleCount(INITIAL_VISIBLE_COUNT);
            }}
          >
            {isVi ? "Đặt lại bộ lọc" : "Reset filters"}
          </Button>
        </div>
      ) : (
        <section
          aria-label={isVi ? "Tường ảnh pixel động" : "Animated pixel photo wall"}
          data-testid="masonry-wall"
          data-columns={columnCount}
          className="flex items-start gap-2.5 sm:gap-3"
        >
          {masonryColumns.map((columnItems, colIdx) => (
            <div
              key={colIdx}
              className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-3"
            >
              {columnItems.map((item) => {
                const aspectClass = getAspectClass(item);
                return (
                  <article
                    key={item.id}
                    data-artwork-id={item.id}
                    className="group relative w-full overflow-hidden bg-[var(--nb-screen-bg)] ring-1 ring-[var(--nb-border)]/15 transition-shadow duration-150 hover:ring-2 hover:ring-[var(--nb-accent)] focus-within:ring-2 focus-within:ring-[var(--nb-accent)]"
                  >
                    <ViewportLazyArtCard aspectClass={aspectClass}>
                      {(isInView) => (
                        <>
                          {renderArtworkPreview(
                            item,
                            bitDepth,
                            effectivelyAnimated && isInView,
                            locale,
                          )}

                          {/* Full-bleed Click Trigger to Open Detail Lightbox */}
                          <button
                            type="button"
                            onClick={() => handleOpenLightbox(item)}
                            aria-label={
                              isVi
                                ? `Xem chi tiết ${item.title.vi}`
                                : `Inspect ${item.title.en}`
                            }
                            className="absolute inset-0 cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--nb-accent)]"
                          />

                          {/* Subtle Hover-Only Title Scrim (100% pure art when idle) */}
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-2.5 pb-2 pt-7 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
                            <span className="block truncate text-xs font-medium leading-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                              {item.title[locale]}
                            </span>
                          </div>
                        </>
                      )}
                    </ViewportLazyArtCard>
                  </article>
                );
              })}
            </div>
          ))}
        </section>
      )}

      {/* Infinite Scroll Sentinel + Fallback Load More */}
      {remainingCount > 0 && (
        <div ref={loadMoreSentinelRef} className="flex justify-center pt-6">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setVisibleCount((prev) => prev + LOAD_MORE_STEP);
              playSound("click");
            }}
          >
            {isVi
              ? `Xem thêm (${remainingCount})`
              : `Load more (${remainingCount})`}
          </Button>
        </div>
      )}

      {/* Detail Lightbox Modal (Full uncropped artwork + all controls) */}
      <Dialog
        open={selectedItem !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedId(null);
            setModalExportState("idle");
            setModalExportLabel("");
            setWallpaperMenuOpen(false);
          }
        }}
      >
        <DialogPortal>
          <DialogBackdrop />
          <DialogPopup className="max-h-[95dvh] w-[min(96vw,64rem)] max-w-5xl overflow-y-auto p-0">
            {selectedItem && (
              <div className="flex flex-col">
                {/* Modal Header */}
                <div className="flex items-start justify-between gap-3 border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-4 py-2.5 text-[var(--nb-fg)]">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {selectedItem.isNew && <Badge variant="accent">NEW</Badge>}
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {formatBitLabel(modalBitDepth)}
                      </Badge>
                      <span className="font-mono text-[10px] text-[var(--nb-muted)]">
                        &lt;{selectedItem.componentName} /&gt;
                      </span>
                    </div>
                    <DialogTitle className="nb-font-display text-lg font-bold leading-snug text-[var(--nb-fg)]">
                      {selectedItem.title[locale]}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-[var(--nb-muted)]">
                      {selectedItem.subtitle[locale]}
                    </DialogDescription>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {filteredItems.length > 1 && selectedIndex >= 0 && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleStepLightbox(-1)}
                          aria-label={isVi ? "Tác phẩm trước" : "Previous artwork"}
                          className="nb-surface nb-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center p-0"
                        >
                          <ChevronLeftIcon size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStepLightbox(1)}
                          aria-label={isVi ? "Tác phẩm tiếp theo" : "Next artwork"}
                          className="nb-surface nb-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center p-0"
                        >
                          <ChevronRightIcon size={14} />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedId(null)}
                      aria-label={isVi ? "Đóng hộp xem lớn" : "Close lightbox"}
                      className="nb-surface nb-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center p-0"
                    >
                      <CloseIcon size={14} />
                    </button>
                  </div>
                </div>

                {/* Live Uncropped Artwork Stage */}
                <div
                  ref={lightboxHostRef}
                  className="bg-[var(--nb-bg)] p-3 sm:p-4 [&_canvas]:[image-rendering:crisp-edges] [&_canvas]:[image-rendering:pixelated]"
                >
                  <div
                    className={
                      selectedItem.descriptor.kind === "terrarium" ||
                      selectedItem.descriptor.kind === "seatown"
                        ? "mx-auto max-w-[940px]"
                        : ""
                    }
                  >
                    {renderLightboxArtwork(
                      selectedItem,
                      modalBitDepth,
                      setModalBitDepth,
                      modalAnimated,
                      locale,
                    )}
                  </div>
                </div>

                {/* Modal Action Bar */}
                <div className="flex flex-col gap-2.5 border-t-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-4 py-2.5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      role="group"
                      aria-label={isVi ? "Chọn độ phân giải phóng to" : "Lightbox resolution"}
                      className="inline-flex border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-0.5"
                    >
                      {BIT_DEPTHS.map((depth) => {
                        const active = modalBitDepth === depth;
                        return (
                          <button
                            key={depth}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setModalBitDepth(depth);
                              setModalExportState("idle");
                              playSound("click");
                            }}
                            className={`nb-font-mono cursor-pointer px-2 py-1 text-[10px] font-bold uppercase ${
                              active
                                ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                                : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface-alt)]"
                            }`}
                          >
                            {formatBitLabel(depth)}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      disabled={reducedMotion}
                      onClick={() => {
                        setModalPaused((prev) => !prev);
                        playSound("toggle");
                      }}
                      className="nb-surface nb-interactive nb-font-display inline-flex h-8 cursor-pointer items-center gap-1.5 px-2.5 text-[11px] font-bold uppercase disabled:cursor-not-allowed disabled:opacity-65"
                    >
                      {modalAnimated ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
                      <span>
                        {modalAnimated
                          ? isVi
                            ? "Tạm dừng"
                            : "Pause"
                          : isVi
                            ? "Chạy"
                            : "Play"}
                      </span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div ref={wallpaperPopoverRef} className="relative">
                      {wallpaperMenuOpen && (
                        <div
                          role="dialog"
                          data-testid="wallpaper-menu"
                          aria-label={
                            isVi
                              ? "Chọn kích thước ảnh nền"
                              : "Choose wallpaper resolution"
                          }
                          className="absolute bottom-full right-0 z-50 mb-2 w-[min(92vw,24rem)] border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-3 text-[var(--nb-fg)] shadow-[4px_4px_0_0_var(--nb-border)]"
                        >
                          <div className="mb-2 flex items-center justify-between gap-2 border-b border-[var(--nb-border)]/25 pb-2">
                            <span className="nb-font-display text-xs font-bold uppercase tracking-wide">
                              {isVi ? "Tải ảnh nền sắc nét" : "Crisp Wallpaper Export"}
                            </span>
                            <div
                              role="group"
                              aria-label={isVi ? "Chế độ ghép khung" : "Fit mode"}
                              className="inline-flex border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-0.5"
                            >
                              {(
                                [
                                  {
                                    id: "cover" as const,
                                    en: "Fill",
                                    vi: "Lấp đầy",
                                  },
                                  {
                                    id: "contain" as const,
                                    en: "Full + BG",
                                    vi: "Toàn cảnh",
                                  },
                                ] as const
                              ).map((mode) => {
                                const active = wallpaperFitMode === mode.id;
                                return (
                                  <button
                                    key={mode.id}
                                    type="button"
                                    aria-pressed={active}
                                    data-fit-mode={mode.id}
                                    onClick={() => {
                                      setWallpaperFitMode(mode.id);
                                      playSound("toggle");
                                    }}
                                    className={`cursor-pointer px-2 py-0.5 text-[10px] font-bold whitespace-nowrap transition-colors ${
                                      active
                                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                                        : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface)]"
                                    }`}
                                  >
                                    {mode[locale]}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                            {WALLPAPER_PRESETS.map((preset) => {
                              const resolved = resolveWallpaperSize(
                                sourceCanvasSize.w,
                                sourceCanvasSize.h,
                                preset,
                              );
                              return (
                                <button
                                  key={preset.id}
                                  type="button"
                                  data-preset-id={preset.id}
                                  onClick={() => void handleDownloadWallpaper(preset)}
                                  className="nb-interactive flex cursor-pointer flex-col items-start gap-0.5 border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2.5 py-2 text-left transition-colors hover:bg-[var(--nb-accent)] hover:text-[var(--nb-accent-fg)]"
                                >
                                  <span className="text-[11px] font-bold leading-tight">
                                    {preset.label[locale]}
                                  </span>
                                  <span className="font-mono text-[10px] opacity-80">
                                    {resolved.width}×{resolved.height} · {preset.aspectLabel}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          <p className="mt-2 text-[10px] leading-snug text-[var(--nb-muted)]">
                            {wallpaperFitMode === "cover"
                              ? isVi
                                ? "Chế độ Lấp đầy: cắt cân giữa, giữ nét pixel tuyệt đối (nearest-neighbor)."
                                : "Fill mode: center-cropped with razor-sharp nearest-neighbor pixels."
                              : isVi
                                ? "Chế độ Toàn cảnh: giữ nguyên bức tranh & pha màu nền mượt từ cạnh tranh."
                                : "Full + BG mode: full uncropped artwork over edge-matched gradient."}
                          </p>
                        </div>
                      )}

                      <button
                        type="button"
                        aria-expanded={wallpaperMenuOpen}
                        aria-haspopup="dialog"
                        onClick={handleToggleWallpaperMenu}
                        title={
                          isVi
                            ? "Tải ảnh nền cho Điện thoại, Laptop, Màn hình lớn 4K & Siêu rộng"
                            : "Download wallpaper for Phone, Laptop, 4K Desktop & Ultrawide"
                        }
                        className="nb-interactive inline-flex h-8 cursor-pointer items-center gap-1.5 border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] px-3 font-mono text-[11px] font-bold uppercase text-[var(--nb-accent-fg)]"
                      >
                        {modalExportState === "ok" ? (
                          <CheckIcon size={13} />
                        ) : (
                          <DownloadIcon size={13} />
                        )}
                        <span>
                          {modalExportState === "ok"
                            ? isVi
                              ? `Đã tải ảnh nền (${modalExportLabel})`
                              : `Saved wallpaper (${modalExportLabel})`
                            : modalExportState === "err"
                              ? isVi
                                ? "Lỗi xuất PNG"
                                : "Export Failed"
                              : isVi
                                ? "Tải ảnh nền"
                                : "Wallpaper"}
                        </span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyJsx(
                          `modal-${selectedItem.id}`,
                          selectedItem.jsxSnippet(modalBitDepth),
                        )
                      }
                      className="nb-surface nb-interactive inline-flex h-8 cursor-pointer items-center gap-1.5 px-3 font-mono text-[11px] font-bold uppercase"
                    >
                      {copyStatus[`modal-${selectedItem.id}`] === "ok" ? (
                        <CheckIcon size={13} />
                      ) : (
                        <CodeIcon size={13} />
                      )}
                      <span>
                        {copyStatus[`modal-${selectedItem.id}`] === "ok"
                          ? isVi
                            ? "Đã chép JSX"
                            : "Copied JSX"
                          : copyStatus[`modal-${selectedItem.id}`] === "err"
                            ? isVi
                              ? "Lỗi chép"
                              : "Copy Failed"
                            : "Copy JSX"}
                      </span>
                    </button>

                    <Link to={selectedItem.docsPath} className="no-underline">
                      <Button size="sm" variant="outline" className="h-8">
                        {isVi ? "Xem Docs" : "Docs"}
                        <ExternalLinkIcon size={12} />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </DialogPopup>
        </DialogPortal>
      </Dialog>
      </>
      )}
    </main>
  );
}
