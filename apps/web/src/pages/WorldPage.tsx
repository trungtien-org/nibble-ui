import * as React from "react";
import {
  AvatarGroup,
  Badge,
  Button,
  CheckIcon,
  ChevronRightIcon,
  CodeIcon,
  CopyIcon,
  DecodeText,
  DotMatrixCard,
  DownloadIcon,
  NIBBLE_DENSITIES,
  PIXEL_FLORA_META,
  PIXEL_FLORA_NAMES,
  PixelCardDeck,
  PixelCelestialCard,
  PixelCharacter,
  PixelControlCenter,
  PixelFlora,
  PixelFolder,
  PixelGardenCard,
  PixelIsometricWeather,
  PixelLiquidMeter,
  PixelPainting,
  PixelSceneComposer,
  PixelScenicFooter,
  PixelStampGallery,
  PixelTerrarium,
  PixelTreeCard,
  PixelVfxStudio,
  PixelWeather,
  PixelWeatherWorld,
  PixelWorld,
  SparklesIcon,
  type NibbleDensity,
  type PixelBitDepth,
  type PixelCharacterKind,
  type PixelFloraCategory,
  type PixelFloraName,
  type PixelLiquidTone,
  type PixelWeatherKind,
  useNibble,
} from "nibble-ui";
import { useI18n } from "../i18n";
import { copyToClipboard } from "../lib/copy";
import { downloadSvgAsPng, serializeSvgElement, slugifyFilename } from "../lib/export-svg";
import { Link } from "../lib/router";

const DENSITY_LABELS: Record<NibbleDensity, { px: string; en: string; vi: string }> = {
  micro: { px: "1px", en: "Micro", vi: "Vi điểm" },
  crisp: { px: "2px", en: "Crisp", vi: "Sắc nét" },
  classic: { px: "3px", en: "Classic", vi: "Cổ điển" },
  chunky: { px: "4px", en: "Chunky", vi: "Đậm nét" },
};

const BIT_DEPTHS: readonly PixelBitDepth[] = ["8bit", "16bit", "32bit", "64bit"];

const FLORA_CATEGORIES: Array<{ id: "all" | PixelFloraCategory; en: string; vi: string }> = [
  { id: "all", en: "All (25)", vi: "Tất cả (25)" },
  { id: "trees", en: "Trees", vi: "Cây" },
  { id: "flowers", en: "Flowers", vi: "Hoa" },
  { id: "nature", en: "Nature", vi: "Thiên nhiên" },
  { id: "critters", en: "Critters", vi: "Sinh vật" },
  { id: "props", en: "Props", vi: "Tiểu cảnh" },
];

const CHARACTER_ITEMS: Array<{ kind: PixelCharacterKind; en: string; vi: string }> = [
  { kind: "knight", en: "Knight", vi: "Hiệp sĩ" },
  { kind: "mage", en: "Mage", vi: "Pháp sư" },
  { kind: "robot", en: "Robot", vi: "Người máy" },
  { kind: "cat", en: "Cat", vi: "Mèo pixel" },
  { kind: "slime", en: "Slime", vi: "Slime" },
  { kind: "astronaut", en: "Astronaut", vi: "Phi hành gia" },
];

export function WorldPage() {
  const { density, setDensity, playSound } = useNibble();
  const { locale, t } = useI18n();
  const isVi = locale === "vi";

  const [livingBitDepth, setLivingBitDepth] = React.useState<PixelBitDepth>("32bit");
  const [floraCategory, setFloraCategory] = React.useState<"all" | PixelFloraCategory>("all");
  const [spriteFeedback, setSpriteFeedback] = React.useState<string | null>(null);
  const [glasses, setGlasses] = React.useState(5);
  const [liquidTone, setLiquidTone] = React.useState<PixelLiquidTone>("cyan");
  const [weatherKind, setWeatherKind] = React.useState<PixelWeatherKind>("sakura");
  const [inviteClicks, setInviteClicks] = React.useState(0);

  const feedbackTimer = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
    };
  }, []);

  const flashFeedback = (msg: string) => {
    setSpriteFeedback(msg);
    if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
    feedbackTimer.current = window.setTimeout(() => setSpriteFeedback(null), 2200);
  };

  const visibleFlora = React.useMemo(() => {
    if (floraCategory === "all") return PIXEL_FLORA_NAMES;
    return PIXEL_FLORA_NAMES.filter((name) => PIXEL_FLORA_META[name].category === floraCategory);
  }, [floraCategory]);

  const teamItems = React.useMemo(
    () => [
      { id: "u1", name: isVi ? "Minh Anh" : "Maya Chen", initials: "MA", status: "online" as const },
      { id: "u2", name: isVi ? "Hoàng Nam" : "Liam Park", initials: "HN", status: "online" as const },
      { id: "u3", name: isVi ? "Thu Hà" : "Elena Vance", initials: "TH", status: "busy" as const },
      { id: "u4", name: isVi ? "Tuấn Kiệt" : "Noah Sato", initials: "TK", status: "offline" as const },
      { id: "u5", name: isVi ? "Quỳnh Chi" : "Sofia Ruiz", initials: "QC", status: "online" as const },
      { id: "u6", name: isVi ? "Đức Bảo" : "Evan Reed", initials: "DB", status: "busy" as const },
    ],
    [isVi],
  );

  const folderCards = React.useMemo(
    () => [
      { id: "n1", title: isVi ? "Hệ 8/16/32/64-BIT" : "8/16/32/64-BIT Engine", subtitle: "HD Bayer 4x4 Dither" },
      { id: "n2", title: isVi ? "36 Stamps + 25 Flora" : "36 Stamps + 25 Flora", subtitle: "Composer · PNG · JSX" },
      { id: "n3", title: isVi ? "84 mục Registry" : "84 Registry Items", subtitle: "4 Templates + MCP + Skills" },
    ],
    [isVi],
  );

  const deckCards = React.useMemo(
    () => [
      {
        id: "d1",
        title: "LIVING 24H",
        badge: "01/03",
        subtitle: isVi ? "4 thế giới kéo 24h" : "4 scrubbable worlds",
        content: (
          <p className="text-xs leading-relaxed text-[var(--nb-muted)]">
            {isVi
              ? "Bốn thẻ thế giới sống Alpine Weather, Sacred Tree, Celestial Sky và Bloom Garden chuyển ánh sáng theo thời gian thực."
              : "Alpine Weather, Sacred Tree, Celestial Sky, and Bloom Garden shift lighting continuously across 24 hours."}
          </p>
        ),
      },
      {
        id: "d2",
        title: "VFX & ART",
        badge: "02/03",
        subtitle: isVi ? "6 bước VFX + 3 tranh" : "6-stage VFX + 3 paintings",
        content: (
          <p className="text-xs leading-relaxed text-[var(--nb-muted)]">
            {isVi
              ? "Xuất sprite-sheet PNG từ PixelVfxStudio, xoay đảo nổi Isometric và thưởng thức tranh bảo tàng Bayer 4x4."
              : "Export deterministic sprite sheets from PixelVfxStudio, toggle floating islands, and enjoy museum paintings."}
          </p>
        ),
      },
      {
        id: "d3",
        title: "SCENIC 32-BIT",
        badge: "03/03",
        subtitle: isVi ? "3 phong cảnh động" : "3 animated footers",
        content: (
          <p className="text-xs leading-relaxed text-[var(--nb-muted)]">
            {isVi
              ? "Đồng Cỏ Mây, Chùa Anh Đào và Nhà Gỗ Đêm chuyển mượt giữa 8-bit, 16-bit và 32-bit ngay dưới cuối trang."
              : "Meadow Sky, Sakura Pagoda, and Night Cottage switch smoothly across 8-bit, 16-bit, and 32-bit."}
          </p>
        ),
      },
    ],
    [isVi],
  );

  const exportSpriteSvg = async (containerId: string, label: string) => {
    const host = document.getElementById(containerId);
    const svg = host?.querySelector("svg");
    if (!svg) return;
    const svgString = serializeSvgElement(svg);
    await copyToClipboard(svgString);
    playSound("confirm");
    flashFeedback(isVi ? `Đã chép SVG: ${label}` : `Copied SVG: ${label}`);
  };

  const exportSpritePng = async (containerId: string, fileBase: string, label: string) => {
    const host = document.getElementById(containerId);
    const svg = host?.querySelector("svg");
    if (!svg) return;
    await downloadSvgAsPng(svg, `${slugifyFilename(fileBase)}.png`, { size: 128 });
    playSound("confirm");
    flashFeedback(isVi ? `Đã tải PNG: ${label}` : `Downloaded PNG: ${label}`);
  };

  const handleCopyJsx = async (snippet: string, label: string) => {
    await copyToClipboard(snippet);
    playSound("confirm");
    flashFeedback(isVi ? `Đã chép JSX: ${label}` : `Copied JSX: ${label}`);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6 lg:py-12">
      {/* 1. HERO + DENSITY SWITCHER */}
      <section className="space-y-6 border-b-2 border-[var(--nb-border)]/40 pb-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent" className="max-w-full whitespace-normal text-left">
            <SparklesIcon size={12} className="shrink-0" />
            <span>{t.world.badge}</span>
          </Badge>
          <Badge variant="outline">
            {DENSITY_LABELS[density].px} ·{" "}
            {isVi ? DENSITY_LABELS[density].vi : DENSITY_LABELS[density].en}
          </Badge>
        </div>

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl space-y-3">
            <DecodeText
              as="h1"
              playKey={locale}
              speedMs={16}
              text={t.world.title}
              className="nb-font-display text-3xl font-bold leading-snug tracking-tight sm:text-4xl lg:text-5xl"
            />
            <p className="text-sm leading-relaxed text-[var(--nb-muted)] sm:text-base">
              {t.world.subtitle}
            </p>
          </div>

          {/* 4 Micro-Pixel Density Switcher */}
          <div className="nb-surface shrink-0 space-y-2 p-3">
            <div className="nb-font-display text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              {t.world.densityLabel}
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {NIBBLE_DENSITIES.map((d) => {
                const active = density === d;
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setDensity(d);
                      playSound("click");
                    }}
                    className={`nb-interactive nb-font-display cursor-pointer border-2 px-2.5 py-1.5 text-[11px] font-bold uppercase whitespace-nowrap ${
                      active
                        ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "border-[var(--nb-border)]/40 bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] hover:border-[var(--nb-border)]"
                    }`}
                  >
                    {DENSITY_LABELS[d].px} {isVi ? DENSITY_LABELS[d].vi : DENSITY_LABELS[d].en}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2. LIVING 24-HOUR PIXEL WORLDS (4x PixelLivingCard) */}
      <section id="living-worlds" className="scroll-mt-20 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <Badge variant="accent">24-HOUR SCRUBBABLE WORLDS</Badge>
            <h2 className="nb-font-display text-2xl font-bold leading-snug">
              {isVi
                ? "1. Bốn Thế Giới Pixel Sống 24 Giờ (PixelLivingCard)"
                : "1. Living 24-Hour Pixel Worlds (PixelLivingCard)"}
            </h2>
            <p className="max-w-2xl text-xs text-[var(--nb-muted)] sm:text-sm">
              {isVi
                ? "Kéo thanh thời gian 0–24h ngay trên từng thẻ hoặc đổi độ sâu pixel 8-BIT / 16-BIT / 32-BIT / 64-BIT để xem bầu trời dither Bayer, đèn lồng và đom đóm chuyển đổi trực tiếp."
                : "Drag the 0–24h scrubber on any card or switch between 8-BIT, 16-BIT, 32-BIT, and 64-BIT to watch Bayer-dithered skies, lanterns, and fireflies evolve in real time."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-0.5">
              {BIT_DEPTHS.map((depth) => (
                <button
                  key={depth}
                  type="button"
                  aria-pressed={livingBitDepth === depth}
                  onClick={() => {
                    setLivingBitDepth(depth);
                    playSound("click");
                  }}
                  className={`nb-font-mono cursor-pointer px-2 py-1 text-[10px] font-bold uppercase ${
                    livingBitDepth === depth
                      ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface)]"
                  }`}
                >
                  {depth.replace("bit", "-BIT")}
                </button>
              ))}
            </div>
            <Link to="/docs/components/pixel-living-card" className="no-underline">
              <Button size="sm" variant="outline">
                Docs <ChevronRightIcon size={13} />
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="min-w-0">
            <PixelWeatherWorld
              defaultHour={8.5}
              weather="sunny"
              bitDepth={livingBitDepth}
              locale={isVi ? "vi" : "en"}
              location={isVi ? "Sa Pa · Bình Minh" : "Alpine Morning"}
              showWorldSwitcher={false}
              showScrubber
            />
          </div>
          <div className="min-w-0">
            <PixelTreeCard
              defaultHour={17.5}
              season="autumn"
              bitDepth={livingBitDepth}
              locale={isVi ? "vi" : "en"}
              location={isVi ? "Cây Thần · Hoàng Hôn" : "Sacred Dusk"}
              showWorldSwitcher={false}
              showScrubber
            />
          </div>
          <div className="min-w-0">
            <PixelCelestialCard
              defaultHour={22.5}
              bitDepth={livingBitDepth}
              locale={isVi ? "vi" : "en"}
              location={isVi ? "Đêm Sao Thiên Văn" : "Celestial Night"}
              showWorldSwitcher={false}
              showScrubber
            />
          </div>
          <div className="min-w-0">
            <PixelGardenCard
              defaultHour={12.5}
              season="spring"
              bitDepth={livingBitDepth}
              locale={isVi ? "vi" : "en"}
              location={isVi ? "Vườn Hoa Nở" : "Bloom Garden"}
              showWorldSwitcher={false}
              showScrubber
            />
          </div>
        </div>
      </section>

      {/* 2B. PIXEL SCENE COMPOSER (DRAG-AND-DROP LIVING STUDIO) */}
      <section id="composer" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <Badge variant="accent">NEW · 64-BIT LIVING STUDIO</Badge>
            <h2 className="nb-font-display text-2xl font-bold leading-snug">
              {isVi
                ? "2. Xưởng Ghép Tranh Pixel Sống (PixelSceneComposer)"
                : "2. Living Scene Composer Studio (PixelSceneComposer)"}
            </h2>
            <p className="max-w-2xl text-xs text-[var(--nb-muted)] sm:text-sm">
              {isVi
                ? "Kéo-thả 36 mảnh ghép 32px/64px lên 4 nền tranh dither Bayer 24h, đổi 5 thời tiết, sắp xếp lớp trước/sau, nạp 4 preset mẫu và xuất ảnh PNG HD hoặc mã React JSX tức thì."
                : "Drag and drop 36 animated 32px/64px stamps onto 4 Bayer-dithered 24h backdrops, layer depths, toggle 5 weather overlays, load 4 presets, and export HD PNG or React JSX in one click."}
            </p>
          </div>
          <Link to="/docs/components/pixel-scene-composer" className="no-underline">
            <Button size="sm" variant="outline">
              Docs <ChevronRightIcon size={13} />
            </Button>
          </Link>
        </div>

        <PixelSceneComposer
          defaultPreset="alpine-cabin"
          defaultResolution={64}
          locale={isVi ? "vi" : "en"}
          animated
        />
      </section>

      {/* 3. PIXEL WORLD STAGE */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="nb-font-display text-2xl font-bold leading-snug">
              {isVi
                ? "3. PixelWorld — Sân Khấu Sa Bàn Sống 64-BIT"
                : "3. PixelWorld — 64-BIT Living Diorama Stage"}
            </h2>
            <p className="text-xs text-[var(--nb-muted)] sm:text-sm">{t.world.worldSubtitle}</p>
          </div>
          <Link to="/docs/components/pixel-world" className="no-underline">
            <Button size="sm" variant="outline">
              PixelWorld Docs <ChevronRightIcon size={13} />
            </Button>
          </Link>
        </div>

        <PixelWorld
          defaultScene="cottage"
          defaultWeather="rain"
          defaultTimeOfDay="night"
          defaultCharacter="mage"
          defaultBitDepth="64bit"
          locale={isVi ? "vi" : "en"}
          location={isVi ? "Làng Pixel · Đà Lạt" : "Pixel Village · Kyoto"}
          interactive
          showControls
        />
      </section>

      {/* 4. PIXEL TERRARIUM + SPRITE & CRITTER EXPORTER GALLERY */}
      <section id="terrarium" className="scroll-mt-20 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="nb-font-display text-2xl font-bold">
              {isVi
                ? "4. PixelTerrarium — Khu Vườn Tương Tác"
                : "4. PixelTerrarium — Interactive Garden"}
            </h2>
            <p className="text-xs text-[var(--nb-muted)] sm:text-sm">{t.world.terrariumSubtitle}</p>
          </div>
          <Link to="/docs/components/pixel-flora" className="no-underline">
            <Button size="sm" variant="outline">
              PixelFlora Docs <ChevronRightIcon size={13} />
            </Button>
          </Link>
        </div>

        <PixelTerrarium
          title={isVi ? "KHU VƯỜN SINH VẬT SỐNG" : "LIVING PIXEL TERRARIUM"}
          locale={isVi ? "vi" : "en"}
          defaultTimeOfDay="day"
          defaultBitDepth="64bit"
          animated
        />

        {/* Sprite & Critter Gallery with 1-click Copy JSX / Copy SVG / Download PNG */}
        <div className="nb-frame space-y-6 p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h3 className="nb-font-display text-lg font-bold">
                {isVi
                  ? "Thư Viện Sprite & Sinh Vật — Xuất 1-Click JSX / SVG / PNG"
                  : "Sprite & Critter Gallery — 1-Click JSX / SVG / PNG"}
              </h3>
              <p className="text-xs text-[var(--nb-muted)]">
                {isVi
                  ? "Bao gồm đủ 25 loài PixelFlora và 6 nhân vật PixelCharacter — sao chép mã JSX, SVG sắc nét hoặc tải ảnh PNG 128×128 tức thì."
                  : "All 25 PixelFlora sprites and 6 PixelCharacter companions — copy JSX, crisp SVG markup, or download 128×128 PNGs in one click."}
              </p>
            </div>
            {spriteFeedback && (
              <Badge variant="success">
                <CheckIcon size={12} />
                <span>{spriteFeedback}</span>
              </Badge>
            )}
          </div>

          {/* 6 PixelCharacter Companions */}
          <div className="space-y-3">
            <div className="nb-font-display text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              {isVi ? "6 Nhân vật PixelCharacter" : "6 PixelCharacter Companions"}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {CHARACTER_ITEMS.map((ch) => {
                const domId = `sprite-char-${ch.kind}`;
                const jsx = `<PixelCharacter character="${ch.kind}" action="idle" size={48} bitDepth="32bit" />`;
                return (
                  <div
                    key={ch.kind}
                    className="nb-surface flex min-w-0 flex-col items-center gap-2 p-3 text-center"
                  >
                    <div
                      id={domId}
                      className="flex h-14 items-center justify-center"
                    >
                      <PixelCharacter character={ch.kind} action="idle" size={48} bitDepth="32bit" />
                    </div>
                    <div className="w-full">
                      <div className="truncate text-[11px] font-bold">
                        {isVi ? ch.vi : ch.en}
                      </div>
                      <div className="truncate font-mono text-[9px] text-[var(--nb-muted)]">
                        {ch.kind}
                      </div>
                    </div>
                    <div className="grid w-full grid-cols-3 gap-1 pt-1">
                      <button
                        type="button"
                        onClick={() => void handleCopyJsx(jsx, ch.kind)}
                        title={isVi ? "Chép JSX" : "Copy JSX"}
                        className="nb-surface nb-interactive flex cursor-pointer items-center justify-center gap-0.5 px-1 py-1 font-mono text-[9px] font-bold"
                      >
                        <CodeIcon size={10} />
                        JSX
                      </button>
                      <button
                        type="button"
                        onClick={() => void exportSpriteSvg(domId, ch.kind)}
                        title={isVi ? "Chép SVG" : "Copy SVG"}
                        className="nb-surface nb-interactive flex cursor-pointer items-center justify-center gap-0.5 px-1 py-1 font-mono text-[9px] font-bold"
                      >
                        <CopyIcon size={10} />
                        SVG
                      </button>
                      <button
                        type="button"
                        onClick={() => void exportSpritePng(domId, `nibble-${ch.kind}`, ch.kind)}
                        title={isVi ? "Tải PNG" : "Download PNG"}
                        className="nb-surface nb-interactive flex cursor-pointer items-center justify-center gap-0.5 px-1 py-1 font-mono text-[9px] font-bold"
                      >
                        <DownloadIcon size={10} />
                        PNG
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 25 PixelFlora Sprites */}
          <div className="space-y-3 border-t-2 border-[var(--nb-border)]/30 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="nb-font-display text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                {t.world.floraGridTitle}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FLORA_CATEGORIES.map((cat) => {
                  const active = floraCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setFloraCategory(cat.id);
                        playSound("blip");
                      }}
                      className={`nb-surface nb-interactive nb-font-display cursor-pointer px-2.5 py-1 text-[10px] font-bold uppercase ${
                        active ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""
                      }`}
                    >
                      {isVi ? cat.vi : cat.en}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
              {visibleFlora.map((name: PixelFloraName) => {
                const meta = PIXEL_FLORA_META[name];
                const domId = `sprite-flora-${name}`;
                const jsx = `<PixelFlora name="${name}" size={36} />`;
                return (
                  <div
                    key={name}
                    className="nb-surface flex min-w-0 flex-col items-center gap-1.5 p-2.5 text-center"
                  >
                    <div
                      id={domId}
                      className="flex h-11 items-center justify-center"
                    >
                      <PixelFlora name={name} size={36} />
                    </div>
                    <div className="w-full">
                      <div className="truncate text-[11px] font-bold">
                        {isVi ? meta.labelVi : meta.label}
                      </div>
                      <div className="truncate font-mono text-[9px] text-[var(--nb-muted)]">
                        {name}
                      </div>
                    </div>
                    <div className="grid w-full grid-cols-3 gap-1 pt-0.5">
                      <button
                        type="button"
                        onClick={() => void handleCopyJsx(jsx, name)}
                        title={isVi ? "Chép JSX" : "Copy JSX"}
                        className="nb-surface nb-interactive flex cursor-pointer items-center justify-center px-1 py-1 font-mono text-[9px] font-bold"
                      >
                        JSX
                      </button>
                      <button
                        type="button"
                        onClick={() => void exportSpriteSvg(domId, name)}
                        title={isVi ? "Chép SVG" : "Copy SVG"}
                        className="nb-surface nb-interactive flex cursor-pointer items-center justify-center px-1 py-1 font-mono text-[9px] font-bold"
                      >
                        SVG
                      </button>
                      <button
                        type="button"
                        onClick={() => void exportSpritePng(domId, `nibble-flora-${name}`, name)}
                        title={isVi ? "Tải PNG" : "Download PNG"}
                        className="nb-surface nb-interactive flex cursor-pointer items-center justify-center px-1 py-1 font-mono text-[9px] font-bold"
                      >
                        PNG
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4B. 36 PIXEL STAMP GALLERY (32px / 64px) */}
      <section id="stamps" className="scroll-mt-20 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <Badge variant="accent">NEW · 36 STAMPS · 32PX / 64PX</Badge>
            <h2 className="nb-font-display text-2xl font-bold leading-snug">
              {isVi
                ? "5. Kho 36 Mảnh Pixel 32px/64px (PixelStampGallery)"
                : "5. 36 Pixel Stamp Library 32px/64px (PixelStampGallery)"}
            </h2>
            <p className="max-w-2xl text-xs text-[var(--nb-muted)] sm:text-sm">
              {isVi
                ? "Kho 36 asset pixel art Bayer-dither tách rời theo 7 danh mục (trời, cây, hoa, nhà, địa hình, sinh vật, khí quyển) — kéo thanh ánh sáng 24h, lật ngang, chép JSX và tải PNG trong suốt."
                : "36 standalone Bayer-dithered pixel art stamps across 7 categories with 24-hour lighting preview, night glow emissions, flip X, JSX copy, and transparent PNG download."}
            </p>
          </div>
          <Link to="/docs/components/pixel-stamp" className="no-underline">
            <Button size="sm" variant="outline">
              Docs <ChevronRightIcon size={13} />
            </Button>
          </Link>
        </div>

        <PixelStampGallery
          locale={isVi ? "vi" : "en"}
          defaultResolution={64}
          defaultHour={17.5}
          animated
        />
      </section>

      {/* 5. ANIMATED PIXEL PAINTING GALLERY */}
      <section id="paintings" className="scroll-mt-20 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <Badge variant="outline">MUSEUM PIXEL GALLERY</Badge>
            <h2 className="nb-font-display text-2xl font-bold leading-snug">
              {isVi
                ? "6. Triển Lãm Tranh Pixel Động (PixelPainting)"
                : "6. Animated Pixel Painting Gallery (PixelPainting)"}
            </h2>
            <p className="max-w-2xl text-xs text-[var(--nb-muted)] sm:text-sm">
              {isVi
                ? "Bốn tác phẩm nghệ thuật 64-bit chuyển động được vẽ bằng thuật toán Bayer 4×4: Vũ Trụ Mặt Trời, Mặt Trăng Chuyển Pha 3D xoay đều, Phế Tích Đón Nắng và Cầu Sóng Lục Giác."
                : "Four museum-framed 64-bit procedural animations painted with Bayer 4×4 dithering: Solar Cosmos, 3D rotating Lunar Phase, Sunlit Ruins, and Hex Wave Orb."}
            </p>
          </div>
          <Link to="/docs/components/pixel-painting" className="no-underline">
            <Button size="sm" variant="outline">
              Docs <ChevronRightIcon size={13} />
            </Button>
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="min-w-0">
            <PixelPainting
              scene="solar-cosmos"
              bitDepth="64bit"
              framed
              interactiveSwitcher={false}
              locale={isVi ? "vi" : "en"}
            />
          </div>
          <div className="min-w-0">
            <PixelPainting
              scene="lunar-orbit"
              bitDepth="64bit"
              framed
              interactiveSwitcher={false}
              locale={isVi ? "vi" : "en"}
            />
          </div>
          <div className="min-w-0">
            <PixelPainting
              scene="sunlit-ruins"
              bitDepth="64bit"
              framed
              interactiveSwitcher={false}
              locale={isVi ? "vi" : "en"}
            />
          </div>
          <div className="min-w-0">
            <PixelPainting
              scene="hex-wave-orb"
              bitDepth="64bit"
              framed
              interactiveSwitcher={false}
              locale={isVi ? "vi" : "en"}
            />
          </div>
        </div>
      </section>

      {/* 6. PROCEDURAL PIXEL VFX STUDIO & FLOATING ISOMETRIC WEATHER */}
      <section id="vfx-iso" className="scroll-mt-20 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <Badge variant="accent">VFX PIPELINE & ISOMETRIC DIORAMA</Badge>
            <h2 className="nb-font-display text-2xl font-bold leading-snug">
              {isVi
                ? "7. Pixel VFX Studio & Đảo Nổi Isometric"
                : "7. Procedural VFX Studio & Floating Isometric Island"}
            </h2>
            <p className="max-w-2xl text-xs text-[var(--nb-muted)] sm:text-sm">
              {isVi
                ? "Thử nghiệm 6 hiệu ứng VFX hạt với pipeline 6 bước và xuất sprite-sheet PNG trực tiếp — cạnh bên là sa bàn thời tiết đảo nổi isometric 32-bit."
                : "Tweak 6 deterministic seeded VFX effects across a 6-stage pipeline with instant PNG sprite-sheet export beside a 32-bit floating isometric island."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/docs/components/pixel-vfx-studio" className="no-underline">
              <Button size="sm" variant="outline">
                VFX Docs <ChevronRightIcon size={13} />
              </Button>
            </Link>
            <Link to="/docs/components/pixel-isometric-weather" className="no-underline">
              <Button size="sm" variant="outline">
                Isometric Docs <ChevronRightIcon size={13} />
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid items-start gap-6 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-7">
            <PixelVfxStudio
              defaultEffect="fusion-core"
              defaultPalette="plasma"
              showPipeline
              locale={isVi ? "vi" : "en"}
            />
          </div>
          <div className="min-w-0 xl:col-span-5">
            <PixelIsometricWeather
              defaultCondition="rain"
              bitDepth="32bit"
              location={isVi ? "Đảo Nổi · Sa Pa" : "Sky Island · Kyoto"}
              locale={isVi ? "vi" : "en"}
              interactive
            />
          </div>
        </div>
      </section>

      {/* 7. TACTILE PIXEL DELIGHT LAB */}
      <section id="tactile" className="scroll-mt-20 space-y-6">
        <div className="space-y-1">
          <Badge variant="outline">TACTILE PIXEL DELIGHT</Badge>
          <h2 className="nb-font-display text-2xl font-bold">
            {isVi ? "8. Phòng Thí Nghiệm Tactile Pixel" : "8. Tactile Pixel Delight Lab"}
          </h2>
          <p className="text-xs text-[var(--nb-muted)] sm:text-sm">{t.world.tactileSubtitle}</p>
        </div>

        {/* DotMatrixCard row */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DotMatrixCard
            title={isVi ? "ĐỒNG HỒ ĐÊM" : "STUDIO CLOCK"}
            subtitle="SYNC NTP"
            value="20:26"
            chartType="wave"
            bars={[3, 5, 8, 6, 4, 7, 9, 5, 6, 4]}
            accent
            footerLeft="UTC+7"
            footerRight="60 FPS"
          />
          <DotMatrixCard
            title={isVi ? "NHỊP ĐỘ BPM" : "SYNTH TEMPO"}
            subtitle="CHIPTUNE"
            value="128"
            unit="BPM"
            chartType="bars"
            bars={[4, 7, 5, 9, 6, 8, 3, 7, 6, 9]}
            footerLeft="SQUARE"
            footerRight="PLAYING"
          />
          <DotMatrixCard
            title={isVi ? "NHIỆT ĐỘ GPU" : "THERMAL"}
            subtitle="PIXEL CORE"
            value="42"
            unit="°C"
            chartType="grid"
            bars={[3, 4, 4, 5, 6, 5, 4, 4, 5, 4]}
            footerLeft={isVi ? "MÁT MẺ" : "OPTIMAL"}
            footerRight="AUTO FAN"
          />
          <DotMatrixCard
            title={isVi ? "MỤC REGISTRY" : "REGISTRY"}
            subtitle="v0.8.0"
            value="84"
            unit="ITEMS"
            chartType="bars"
            bars={[2, 3, 4, 5, 6, 7, 8, 9, 10, 10]}
            accent
            footerLeft="43 UI"
            footerRight="38 BLK"
          />
        </div>

        {/* Liquid Meter + Folder & Card Deck */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-3 lg:col-span-5">
            <PixelLiquidMeter
              title={isVi ? "Bình nước hằng ngày" : "Daily Hydration"}
              subtitle={isVi ? "Rót nước pixel phủ dither" : "Dithered pouring liquid meter"}
              value={glasses}
              max={8}
              unitLabel={isVi ? "ly" : "glasses"}
              incrementLabel={isVi ? "1 ly" : "glass"}
              undoLabel={isVi ? "Hoàn tác" : "Undo"}
              liquidTone={liquidTone}
              onChange={setGlasses}
              showFaucet
            />
            <div className="flex flex-wrap items-center gap-1.5">
              {(["cyan", "accent", "success", "warning"] as const).map((tone) => (
                <button
                  key={tone}
                  type="button"
                  onClick={() => {
                    setLiquidTone(tone);
                    playSound("click");
                  }}
                  className={`nb-surface nb-interactive cursor-pointer px-2.5 py-1 text-[10px] font-bold uppercase ${
                    liquidTone === tone ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""
                  }`}
                >
                  {tone}
                </button>
              ))}
            </div>
          </div>

          <div className="grid min-w-0 gap-6 sm:grid-cols-2 lg:col-span-7">
            <div className="min-w-0 space-y-2">
              <div className="nb-font-display text-xs font-bold uppercase text-[var(--nb-muted)]">
                PixelFolder
              </div>
              <PixelFolder
                title={isVi ? "Ghi chú v0.8" : "Release Notes"}
                subtitle="nibble-ui"
                itemCount={folderCards.length}
                cards={folderCards}
                defaultOpen
              />
            </div>

            <div className="min-w-0 space-y-2">
              <div className="nb-font-display text-xs font-bold uppercase text-[var(--nb-muted)]">
                PixelCardDeck
              </div>
              <PixelCardDeck cards={deckCards} loop />
            </div>
          </div>
        </div>

        {/* Control Center + Avatar Group + Standalone Weather */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-4">
            <PixelControlCenter
              title={isVi ? "ĐIỀU KHIỂN NHANH" : "CONTROL CENTER"}
              defaultBrightness={76}
              defaultVolume={62}
            />
          </div>

          <div className="flex min-w-0 flex-col gap-5 lg:col-span-4">
            <div className="nb-frame flex flex-1 flex-col justify-start gap-5 p-5">
              <div className="space-y-1">
                <div className="nb-font-display text-sm font-bold uppercase">
                  {isVi ? "Nhóm Avatar (AvatarGroup)" : "Stacked AvatarGroup"}
                </div>
                <p className="text-xs text-[var(--nb-muted)]">
                  {isVi
                    ? "Xếp chồng vuông pixel với huy hiệu +N và nút mời thành viên."
                    : "Square stacked pixel avatars with +N overflow badge and invite trigger."}
                </p>
              </div>
              <div className="space-y-4">
                <AvatarGroup
                  items={teamItems}
                  max={4}
                  size="md"
                  inviteLabel={isVi ? "Mời" : "Invite"}
                  onInvite={() => {
                    setInviteClicks((c) => c + 1);
                    playSound("confirm");
                  }}
                />
                <div className="nb-font-mono text-[11px] text-[var(--nb-muted)]">
                  {isVi ? "Số lần bấm Mời:" : "Invite triggers:"} {inviteClicks}
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-4">
            <PixelWeather
              weather={weatherKind}
              onWeatherChange={setWeatherKind}
              location={isVi ? "Đà Nẵng" : "Shibuya"}
              temperatureC={weatherKind === "snow" ? 2 : weatherKind === "sakura" ? 21 : 27}
              bitDepth="64bit"
              locale={isVi ? "vi" : "en"}
              interactive
            />
          </div>
        </div>
      </section>

      {/* 8. ANIMATED 32-BIT PIXEL SCENIC FOOTER SHOWCASE */}
      <section id="scenic-footer" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <Badge variant="accent">ANIMATED 32-BIT SCENIC FOOTER</Badge>
            <h2 className="nb-font-display text-2xl font-bold leading-snug">
              {isVi
                ? "9. Footer Phong Cảnh Pixel Động (PixelScenicFooter)"
                : "9. Animated Scenic Footer (PixelScenicFooter)"}
            </h2>
            <p className="max-w-2xl text-xs text-[var(--nb-muted)] sm:text-sm">
              {isVi
                ? "Chuyển đổi trực tiếp giữa Đồng Cỏ Mây, Chùa Anh Đào, Nhà Gỗ Đêm và 3 mức độ phân giải 8-bit / 16-bit / 32-bit ngay ở thanh điều khiển bên dưới chân trang."
                : "Use the built-in switcher bar below to toggle Meadow Sky, Sakura Pagoda, Night Cottage, and 8-bit / 16-bit / 32-bit pixel densities live."}
            </p>
          </div>

          <Link to="/docs/components/pixel-scenic-footer" className="no-underline">
            <Button size="sm" variant="outline">
              Docs <ChevronRightIcon size={13} />
            </Button>
          </Link>
        </div>

        <div className="nb-frame overflow-hidden">
          <PixelScenicFooter
            variant="sakura-pagoda"
            bitDepth="32bit"
            interactiveSwitcher
            locale={isVi ? "vi" : "en"}
            onSubscribe={() => playSound("confirm")}
          />
        </div>
      </section>
    </div>
  );
}
