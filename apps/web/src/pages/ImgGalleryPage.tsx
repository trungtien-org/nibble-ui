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
  EyeIcon,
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
  PixelTreeCard,
  PixelWeather,
  PixelWeatherWorld,
  SearchIcon,
  SparklesIcon,
  type PixelBitDepth,
  useNibble,
} from "nibble-ui";
import {
  IMG_GALLERY_CATEGORIES,
  IMG_GALLERY_ITEMS,
  countImgGalleryByFilter,
  type ImgGalleryFilter,
  type ImgGalleryItem,
} from "../data/img-gallery";
import { useI18n } from "../i18n";
import { copyToClipboard } from "../lib/copy";
import { Link } from "../lib/router";

const BIT_DEPTHS: readonly PixelBitDepth[] = ["8bit", "16bit", "32bit", "64bit"];
const PAGE_STEP = 8;
const LAZY_VIEWPORT_ROOT_MARGIN = "120px";

type GalleryColumns = 2 | 3;

function formatBitLabel(depth: PixelBitDepth): string {
  return depth.replace("bit", "-BIT").toUpperCase();
}

function getAspectClass(item: ImgGalleryItem): string {
  const aspect = item.aspect ?? (item.category === "paintings" ? "16/10" : "16/9");
  if (aspect === "16/10") return "aspect-[16/10]";
  if (aspect === "4/3") return "aspect-[4/3]";
  return "aspect-video";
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
      className={`relative w-full overflow-hidden border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-screen-bg)] ${aspectClass} [&_canvas]:[image-rendering:crisp-edges] [&_canvas]:[image-rendering:pixelated]`}
    >
      {hasEntered ? (
        children(isInView)
      ) : (
        <div
          aria-hidden="true"
          className="h-full w-full bg-[var(--nb-screen-bg)]/95"
        />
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
          className="h-full w-full"
        />
      );
    case "scenic":
      return (
        <PixelScenicCanvas
          variant={descriptor.variant}
          bitDepth={bitDepth}
          animated={animated}
          className="h-full w-full"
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
          className="h-full w-full max-w-none gap-0 [&_canvas]:h-full [&_canvas]:w-full [&_canvas]:object-cover [&_figcaption]:hidden [&>div]:h-full [&>div]:border-0 [&>div>div]:h-full [&>div>div]:aspect-auto"
        />
      );
    case "living-weather":
      return (
        <div className="flex h-full w-full items-center justify-center bg-[var(--nb-screen-bg)]">
          <PixelWeatherWorld
            defaultHour={descriptor.defaultHour}
            weather={descriptor.weather}
            bitDepth={bitDepth}
            locale={locale}
            location={descriptor.location[locale]}
            showWorldSwitcher={false}
            showScrubber={false}
            animated={animated}
            className="h-full w-auto max-w-none border-x border-y-0 border-white/15 shadow-none [&>div]:aspect-[3/4] [&>div]:h-full [&>div>div:nth-child(2)]:hidden [&>div>div:nth-child(3)]:hidden"
          />
        </div>
      );
    case "living-tree":
      return (
        <div className="flex h-full w-full items-center justify-center bg-[var(--nb-screen-bg)]">
          <PixelTreeCard
            defaultHour={descriptor.defaultHour}
            season={descriptor.season}
            bitDepth={bitDepth}
            locale={locale}
            location={descriptor.location[locale]}
            showWorldSwitcher={false}
            showScrubber={false}
            animated={animated}
            className="h-full w-auto max-w-none border-x border-y-0 border-white/15 shadow-none [&>div]:aspect-[3/4] [&>div]:h-full [&>div>div:nth-child(2)]:hidden [&>div>div:nth-child(3)]:hidden"
          />
        </div>
      );
    case "living-celestial":
      return (
        <div className="flex h-full w-full items-center justify-center bg-[var(--nb-screen-bg)]">
          <PixelCelestialCard
            defaultHour={descriptor.defaultHour}
            bitDepth={bitDepth}
            locale={locale}
            location={descriptor.location[locale]}
            showWorldSwitcher={false}
            showScrubber={false}
            animated={animated}
            className="h-full w-auto max-w-none border-x border-y-0 border-white/15 shadow-none [&>div]:aspect-[3/4] [&>div]:h-full [&>div>div:nth-child(2)]:hidden [&>div>div:nth-child(3)]:hidden"
          />
        </div>
      );
    case "living-garden":
      return (
        <div className="flex h-full w-full items-center justify-center bg-[var(--nb-screen-bg)]">
          <PixelGardenCard
            defaultHour={descriptor.defaultHour}
            season={descriptor.season}
            bitDepth={bitDepth}
            locale={locale}
            location={descriptor.location[locale]}
            showWorldSwitcher={false}
            showScrubber={false}
            animated={animated}
            className="h-full w-auto max-w-none border-x border-y-0 border-white/15 shadow-none [&>div]:aspect-[3/4] [&>div]:h-full [&>div>div:nth-child(2)]:hidden [&>div>div:nth-child(3)]:hidden"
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
          className="h-full w-full border-0 [&_canvas]:object-cover"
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
          className="h-full w-full max-w-none border-0 shadow-none [&>div:first-child]:h-full [&>div:first-child]:aspect-auto [&>div:first-child]:border-b-0 [&>div:first-child>div]:hidden [&>div:nth-child(2)]:hidden [&_canvas]:object-cover"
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
          className="h-full w-full border-0 shadow-none [&>.nb-titlebar]:!hidden [&>div:nth-child(2)]:h-full [&>div:nth-child(2)]:min-h-0 [&>div:nth-child(2)]:border-b-0 [&>div:nth-child(2)>div]:h-full [&>div:nth-child(2)>div]:justify-end [&>div:nth-child(2)>div]:p-3 [&>div:nth-child(2)>div>div:first-child>span]:hidden"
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

  const [activeFilter, setActiveFilter] = React.useState<ImgGalleryFilter>("all");
  const [query, setQuery] = React.useState("");
  const [bitDepth, setBitDepth] = React.useState<PixelBitDepth>("64bit");
  const [columns, setColumns] = React.useState<GalleryColumns>(2);
  const [paused, setPaused] = React.useState(false);
  const [visibleCount, setVisibleCount] = React.useState(PAGE_STEP);

  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [modalBitDepth, setModalBitDepth] = React.useState<PixelBitDepth>("64bit");
  const [modalPaused, setModalPaused] = React.useState(false);

  const [copyStatus, setCopyStatus] = React.useState<Record<string, "ok" | "err">>({});
  const [modalExportState, setModalExportState] = React.useState<"idle" | "ok" | "err">("idle");
  const lightboxHostRef = React.useRef<HTMLDivElement>(null);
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
        playSound("blip");
      }
    },
    [filteredItems, selectedIndex, playSound],
  );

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

  const handleDownloadPng = () => {
    if (!selectedItem) return;
    try {
      const candidates = Array.from(
        lightboxHostRef.current?.querySelectorAll("canvas") ?? [],
      ).filter((el) => el.width > 0 && el.height > 0);
      if (candidates.length === 0) throw new Error("Canvas element not found");
      const canvas = candidates.reduce((largest, current) =>
        current.width * current.height > largest.width * largest.height ? current : largest,
      );

      let dataUrl = "";
      const snap = document.createElement("canvas");
      snap.width = canvas.width;
      snap.height = canvas.height;
      const snapCtx = snap.getContext("2d");
      if (snapCtx) {
        snapCtx.imageSmoothingEnabled = false;
        snapCtx.drawImage(canvas, 0, 0, snap.width, snap.height);
        dataUrl = snap.toDataURL("image/png");
      } else {
        dataUrl = canvas.toDataURL("image/png");
      }

      if (!dataUrl || dataUrl === "data:,") throw new Error("Empty canvas snapshot");
      const anchor = document.createElement("a");
      anchor.href = dataUrl;
      anchor.download = `${selectedItem.id}-${modalBitDepth}.png`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      setModalExportState("ok");
      playSound("confirm");
    } catch {
      setModalExportState("err");
    }
    if (exportTimer.current !== null) window.clearTimeout(exportTimer.current);
    exportTimer.current = window.setTimeout(() => setModalExportState("idle"), 2400);
  };

  const handleFilterChange = (next: ImgGalleryFilter) => {
    setActiveFilter(next);
    setVisibleCount(PAGE_STEP);
    playSound("blip");
  };

  const newCount = React.useMemo(() => countImgGalleryByFilter("new"), []);

  return (
    <main className="mx-auto max-w-[90rem] space-y-6 px-4 py-8 sm:px-6 lg:py-10">
      {/* Compact Museum Hero Header */}
      <section className="nb-frame overflow-hidden bg-[var(--nb-surface)]">
        <div className="flex flex-col gap-5 p-5 sm:p-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">
                <ImageIcon size={12} />
                <span>{isVi ? "BỘ SƯU TẬP ẢNH ĐỘNG" : "ANIMATED ARCHIVE"}</span>
              </Badge>
              <Badge variant="outline">
                {IMG_GALLERY_ITEMS.length} {isVi ? "tác phẩm" : "artworks"}
              </Badge>
              <Badge variant="outline">
                <SparklesIcon size={11} />
                <span>
                  {newCount} {isVi ? "mới nhất" : "new"}
                </span>
              </Badge>
            </div>
            <h1 className="nb-font-display text-2xl font-bold leading-snug tracking-tight sm:text-4xl">
              {isVi ? "Thư Viện Ảnh Pixel Động" : "Animated Pixel Art Gallery"}
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-[var(--nb-muted)] sm:text-sm">
              {isVi
                ? "Tập hợp toàn bộ hồ thủy sinh, phong cảnh footer, tranh bảo tàng Bayer 4×4, thế giới sống và hiệu ứng thời tiết động của Nibble UI. Mở Lightbox để xem sắc nét 64-BIT, tương tác trực tiếp và tải ảnh PNG — sẵn sàng mở rộng thêm ý tưởng mới."
                : "Every living pond terrarium, scenic backdrop, Bayer 4×4 museum painting, 24h world, island diorama, and weather canvas in Nibble UI. Open any artwork at 64-BIT to interact, copy JSX, or export PNG — built to grow with new ideas."}
            </p>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
            {[
              { value: String(IMG_GALLERY_ITEMS.length), label: isVi ? "Ảnh động thật" : "Live canvases" },
              { value: "8–64 BIT", label: isVi ? "Độ phân giải" : "Resolution" },
              { value: "PNG", label: isVi ? "Xuất trực tiếp" : "Direct export" },
              { value: isVi ? "Tự nghỉ" : "Viewport", label: isVi ? "Ngoài khung hình" : "Auto-pause" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="nb-surface bg-[var(--nb-surface-alt)] px-3 py-2 text-center"
              >
                <div className="nb-font-display text-sm font-bold text-[var(--nb-fg)]">
                  {stat.value}
                </div>
                <div className="font-mono text-[9px] uppercase tracking-wider text-[var(--nb-muted)]">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filter Tabs + Search + Global Controls */}
      <section
        aria-label={isVi ? "Bộ lọc thư viện ảnh động" : "Gallery filters and controls"}
        className="nb-surface space-y-3 bg-[var(--nb-surface)] p-3.5 sm:p-4"
      >
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label={isVi ? "Danh mục tác phẩm" : "Artwork categories"}>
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
                className={`nb-interactive nb-font-display inline-flex cursor-pointer items-center gap-1.5 border-2 px-2.5 py-1.5 text-[11px] font-bold uppercase whitespace-nowrap transition-colors ${
                  active
                    ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "border-[var(--nb-border)]/40 bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] hover:border-[var(--nb-border)]"
                }`}
              >
                <span>{cat.label[locale]}</span>
                <span
                  className={`font-mono text-[10px] ${
                    active ? "opacity-90" : "text-[var(--nb-muted)]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2.5 border-t-2 border-[var(--nb-border)]/25 pt-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative min-w-0 flex-1 lg:max-w-md">
            <SearchIcon
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--nb-muted)]"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setVisibleCount(PAGE_STEP);
              }}
              placeholder={
                isVi
                  ? "Tìm theo tên EN/VI, component (vd: Sakura, Pond, Saturn)..."
                  : "Search by EN/VI title or component (e.g. Sakura, Pond, Saturn)..."
              }
              aria-label={isVi ? "Tìm kiếm tác phẩm ảnh động" : "Search animated artworks"}
              className="h-9 w-full border-2 border-[var(--nb-border)] bg-[var(--nb-bg)] pl-9 pr-3 text-xs text-[var(--nb-fg)] placeholder:text-[var(--nb-muted)] focus:outline-2 focus:outline-[var(--nb-accent)]"
            />
          </div>

          {/* Global Bit-Depth + Column Layout + Pause All */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label={isVi ? "Số cột lưới hiển thị" : "Grid column density"}
              className="hidden border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-0.5 md:inline-flex"
            >
              {([2, 3] as const).map((colCount) => {
                const active = columns === colCount;
                return (
                  <button
                    key={colCount}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setColumns(colCount);
                      playSound("click");
                    }}
                    className={`nb-font-mono cursor-pointer px-2 py-1 text-[10px] font-bold uppercase whitespace-nowrap transition-colors ${
                      active
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface)]"
                    }`}
                  >
                    {colCount === 2
                      ? isVi
                        ? "2 cột (Rõ)"
                        : "2 Col (Crisp)"
                      : isVi
                        ? "3 cột (Gọn)"
                        : "3 Col (Compact)"}
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label={isVi ? "Độ phân giải toàn bộ lưới" : "Global grid resolution"}
              className="inline-flex border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-0.5"
            >
              {BIT_DEPTHS.map((depth) => {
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
                    className={`nb-font-mono cursor-pointer px-2 py-1 text-[10px] font-bold uppercase transition-colors ${
                      active
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface)]"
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
              title={
                reducedMotion
                  ? isVi
                    ? "Đang tôn trọng chế độ giảm chuyển động của hệ thống"
                    : "Respecting system reduced-motion preference"
                  : undefined
              }
              className={`nb-surface nb-interactive nb-font-display inline-flex h-9 cursor-pointer items-center gap-1.5 px-3 text-[11px] font-bold uppercase whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-65 ${
                paused || reducedMotion
                  ? "bg-[var(--nb-surface-alt)] text-[var(--nb-muted)]"
                  : "bg-[var(--nb-surface)] text-[var(--nb-fg)]"
              }`}
            >
              {effectivelyAnimated ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
              <span>
                {reducedMotion
                  ? isVi
                    ? "Giảm chuyển động"
                    : "Reduced Motion"
                  : effectivelyAnimated
                    ? isVi
                      ? "Tạm dừng tất cả"
                      : "Pause all"
                    : isVi
                      ? "Chạy tất cả"
                      : "Play all"}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Results Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--nb-muted)]">
        <span>
          {isVi
            ? `Đang hiển thị ${visibleItems.length} / ${filteredItems.length} tác phẩm`
            : `Showing ${visibleItems.length} of ${filteredItems.length} artworks`}
          {activeFilter !== "all" || query.trim()
            ? isVi
              ? ` (tổng ${IMG_GALLERY_ITEMS.length})`
              : ` (${IMG_GALLERY_ITEMS.length} total)`
            : ""}
        </span>
        <span className="font-mono text-[10px] uppercase">
          {formatBitLabel(bitDepth)} ·{" "}
          {effectivelyAnimated ? (isVi ? "ĐANG CHẠY" : "LIVE") : isVi ? "TẠM DỪNG" : "PAUSED"}
        </span>
      </div>

      {/* Gallery Grid */}
      {visibleItems.length === 0 ? (
        <div className="nb-surface flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
          <ImageIcon size={32} className="text-[var(--nb-muted)]" />
          <div className="nb-font-display text-base font-bold">
            {isVi ? "Không tìm thấy tác phẩm phù hợp" : "No matching artworks found"}
          </div>
          <p className="max-w-sm text-xs text-[var(--nb-muted)]">
            {isVi
              ? "Hãy thử từ khóa khác hoặc quay lại danh mục Tất cả."
              : "Try another search keyword or switch back to the All category."}
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setActiveFilter("all");
              setQuery("");
              setVisibleCount(PAGE_STEP);
            }}
          >
            {isVi ? "Đặt lại bộ lọc" : "Reset filters"}
          </Button>
        </div>
      ) : (
        <section
          aria-label={isVi ? "Lưới tác phẩm pixel động" : "Animated pixel artwork grid"}
          className={`grid grid-cols-1 gap-6 md:grid-cols-2 ${
            columns === 3 ? "xl:grid-cols-3" : ""
          }`}
        >
          {visibleItems.map((item) => {
            const snippet = item.jsxSnippet(bitDepth);
            const status = copyStatus[item.id];
            const plateNo = item.descriptor.kind === "painting" ? item.descriptor.plateNo : null;
            const aspectClass = getAspectClass(item);
            return (
              <article
                key={item.id}
                className="nb-surface group flex min-w-0 flex-col overflow-hidden bg-[var(--nb-surface)] shadow-none transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-[var(--nb-accent)]"
              >
                {/* Live Canvas Viewport (Lazy-mounted + Auto-paused off-screen) */}
                <ViewportLazyArtCard aspectClass={aspectClass}>
                  {(isInView) => (
                    <>
                      {renderArtworkPreview(
                        item,
                        bitDepth,
                        effectivelyAnimated && isInView,
                        locale,
                      )}

                      {/* Clickable Overlay Trigger to Open Lightbox */}
                      <button
                        type="button"
                        onClick={() => handleOpenLightbox(item)}
                        aria-label={
                          isVi
                            ? `Phóng to ${item.title.vi} ở 64-BIT`
                            : `Inspect ${item.title.en} at 64-BIT`
                        }
                        className="absolute inset-0 cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--nb-accent)]"
                      />

                      {/* Minimal Gallery Corner Marker (crisp, unobstructed) */}
                      {(item.isNew || plateNo) && (
                        <div className="pointer-events-none absolute left-2 top-2 flex items-center gap-1">
                          {item.isNew && (
                            <span className="border border-[var(--nb-border)] bg-[var(--nb-accent)] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[var(--nb-accent-fg)]">
                              NEW
                            </span>
                          )}
                          {plateNo && (
                            <span className="border border-white/30 bg-[var(--nb-screen-bg)]/85 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-white">
                              {plateNo}
                            </span>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </ViewportLazyArtCard>

                {/* Compact Card Footer */}
                <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="nb-font-display truncate text-sm font-bold leading-snug text-[var(--nb-fg)]">
                        {item.title[locale]}
                      </h2>
                    </div>
                    <p className="line-clamp-1 text-[11px] text-[var(--nb-muted)]">
                      {item.subtitle[locale]}
                    </p>
                    <div className="font-mono text-[10px] text-[var(--nb-muted)]">
                      &lt;{item.componentName} /&gt;
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t border-[var(--nb-border)]/25 pt-2.5">
                    <button
                      type="button"
                      onClick={() => handleOpenLightbox(item)}
                      className="nb-interactive inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase text-[var(--nb-accent-fg)]"
                    >
                      <EyeIcon size={12} />
                      <span>{isVi ? "Phóng to" : "Zoom 64-BIT"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopyJsx(item.id, snippet)}
                      className="nb-interactive inline-flex cursor-pointer items-center justify-center gap-1 border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase text-[var(--nb-fg)] hover:bg-[var(--nb-bg)]"
                    >
                      {status === "ok" ? <CheckIcon size={12} /> : <CodeIcon size={12} />}
                      <span>
                        {status === "ok"
                          ? isVi
                            ? "Đã chép"
                            : "Copied"
                          : status === "err"
                            ? isVi
                              ? "Lỗi chép"
                              : "Failed"
                            : "Copy JSX"}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Pagination Load More */}
      {remainingCount > 0 && (
        <div className="flex justify-center pt-2">
          <Button
            variant="outline"
            onClick={() => {
              setVisibleCount((prev) => prev + PAGE_STEP);
              playSound("click");
            }}
          >
            {isVi
              ? `Xem thêm ${Math.min(PAGE_STEP, remainingCount)} tác phẩm (đang hiện ${visibleItems.length}/${filteredItems.length})`
              : `Load ${Math.min(PAGE_STEP, remainingCount)} more (showing ${visibleItems.length}/${filteredItems.length})`}
          </Button>
        </div>
      )}

      {/* Extensibility Footer Note */}
      <section className="nb-surface flex flex-col items-start justify-between gap-3 bg-[var(--nb-surface-alt)] px-4 py-3.5 text-xs sm:flex-row sm:items-center">
        <div className="space-y-0.5">
          <div className="nb-font-display font-bold text-[var(--nb-fg)]">
            {isVi ? "Kiến trúc manifest sẵn sàng mở rộng" : "Built to grow with new artwork ideas"}
          </div>
          <p className="text-[var(--nb-muted)]">
            {isVi
              ? "Mọi tác phẩm mới chỉ cần thêm 1 mục vào apps/web/src/data/img-gallery.ts — tab, đếm số, tìm kiếm và xuất PNG tự cập nhật."
              : "Adding a new animated artwork only requires one entry in apps/web/src/data/img-gallery.ts — tabs, counts, search, and PNG export update automatically."}
          </p>
        </div>
        <Link to="/world" className="shrink-0 no-underline">
          <Button size="sm" variant="outline">
            {isVi ? "Mở Pixel World" : "Open Pixel World"}
            <ExternalLinkIcon size={12} />
          </Button>
        </Link>
      </section>

      {/* Lightbox Modal (Auto-upgraded to 64-BIT) */}
      <Dialog
        open={selectedItem !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedId(null);
            setModalExportState("idle");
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

                {/* Live 64-BIT Canvas Stage */}
                <div
                  ref={lightboxHostRef}
                  className="bg-[var(--nb-bg)] p-3 sm:p-4 [&_canvas]:[image-rendering:crisp-edges] [&_canvas]:[image-rendering:pixelated]"
                >
                  <div className={selectedItem.descriptor.kind === "terrarium" ? "mx-auto max-w-[940px]" : ""}>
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
                    <button
                      type="button"
                      onClick={handleDownloadPng}
                      title={
                        isVi
                          ? `Tải khung hình ${formatBitLabel(modalBitDepth)} sắc nét (PNG)`
                          : `Download crisp ${formatBitLabel(modalBitDepth)} frame (PNG)`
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
                            ? `Đã tải PNG (${formatBitLabel(modalBitDepth)})`
                            : `Saved ${formatBitLabel(modalBitDepth)} PNG`
                          : modalExportState === "err"
                            ? isVi
                              ? "Lỗi xuất PNG"
                              : "Export Failed"
                            : isVi
                              ? `Tải PNG (${formatBitLabel(modalBitDepth)})`
                              : `Download PNG (${formatBitLabel(modalBitDepth)})`}
                      </span>
                    </button>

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
    </main>
  );
}
