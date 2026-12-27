import * as React from "react";
import {
  AvatarGroup,
  Badge,
  Button,
  CheckIcon,
  ChevronRightIcon,
  DecodeText,
  DotMatrixCard,
  NIBBLE_DENSITIES,
  PIXEL_FLORA_META,
  PIXEL_FLORA_NAMES,
  PixelCardDeck,
  PixelControlCenter,
  PixelFlora,
  PixelFolder,
  PixelLiquidMeter,
  PixelTerrarium,
  PixelWeather,
  PixelWorld,
  SparklesIcon,
  type NibbleDensity,
  type PixelFloraCategory,
  type PixelFloraName,
  type PixelLiquidTone,
  type PixelWeatherKind,
  useNibble,
} from "nibble-ui";
import { useI18n } from "../i18n";
import { copyToClipboard } from "../lib/copy";
import { Link } from "../lib/router";

const DENSITY_LABELS: Record<NibbleDensity, { px: string; en: string; vi: string }> = {
  micro: { px: "1px", en: "Micro", vi: "Vi điểm" },
  crisp: { px: "2px", en: "Crisp", vi: "Sắc nét" },
  classic: { px: "3px", en: "Classic", vi: "Cổ điển" },
  chunky: { px: "4px", en: "Chunky", vi: "Đậm nét" },
};

const FLORA_CATEGORIES: Array<{ id: "all" | PixelFloraCategory; en: string; vi: string }> = [
  { id: "all", en: "All (25)", vi: "Tất cả (25)" },
  { id: "trees", en: "Trees", vi: "Cây" },
  { id: "flowers", en: "Flowers", vi: "Hoa" },
  { id: "nature", en: "Nature", vi: "Thiên nhiên" },
  { id: "critters", en: "Critters", vi: "Sinh vật" },
  { id: "props", en: "Props", vi: "Tiểu cảnh" },
];

export function WorldPage() {
  const { density, setDensity, playSound } = useNibble();
  const { locale, t } = useI18n();
  const isVi = locale === "vi";

  const [floraCategory, setFloraCategory] = React.useState<"all" | PixelFloraCategory>("all");
  const [copiedFlora, setCopiedFlora] = React.useState<PixelFloraName | null>(null);
  const [glasses, setGlasses] = React.useState(5);
  const [liquidTone, setLiquidTone] = React.useState<PixelLiquidTone>("cyan");
  const [weatherKind, setWeatherKind] = React.useState<PixelWeatherKind>("sakura");
  const [inviteClicks, setInviteClicks] = React.useState(0);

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
      { id: "n1", title: isVi ? "Hệ Micro-Pixel" : "Micro-Pixel Engine", subtitle: "1px / 2px / 3px / 4px" },
      { id: "n2", title: isVi ? "25 Sprites Thiên nhiên" : "25 Living Sprites", subtitle: "PixelFlora & Terrarium" },
      { id: "n3", title: isVi ? "73 mục Registry" : "73 Registry Items", subtitle: "npm + shadcn JSON" },
    ],
    [isVi],
  );

  const deckCards = React.useMemo(
    () => [
      {
        id: "d1",
        title: "PIXEL WORLD",
        badge: "01/03",
        subtitle: isVi ? "4 cảnh · 6 thời tiết" : "4 scenes · 6 weather",
        content: (
          <p className="text-xs leading-relaxed text-[var(--nb-muted)]">
            {isVi
              ? "Kết hợp đồng cỏ, ngôi nhà, lâu đài và thành phố cùng 6 nhân vật pixel chạy nhảy theo thời gian thực."
              : "Switch seamlessly between meadow, cottage, castle, and cybercity with 6 animated companions."}
          </p>
        ),
      },
      {
        id: "d2",
        title: "TERRARIUM",
        badge: "02/03",
        subtitle: isVi ? "25 loài cây & sinh vật" : "25 flora & critters",
        content: (
          <p className="text-xs leading-relaxed text-[var(--nb-muted)]">
            {isVi
              ? "Tự tay đặt cây hoa, ong, bướm, đom đóm, vịt và ếch lên bãi cỏ — bật tắt mưa và ngày/đêm tức thì."
              : "Plant trees, flowers, bees, fireflies, frogs, and ducks onto a living lawn with day/night and rain."}
          </p>
        ),
      },
      {
        id: "d3",
        title: "TACTILE LAB",
        badge: "03/03",
        subtitle: isVi ? "Đồ chơi cảm giác thực" : "Playful micro-interactions",
        content: (
          <p className="text-xs leading-relaxed text-[var(--nb-muted)]">
            {isVi
              ? "DotMatrixCard, bình rót nước PixelLiquidMeter, thư mục mở bung và thanh trượt dọc Control Center."
              : "DotMatrixCard LEDs, dithered PixelLiquidMeter pouring, fanning folders, and Control Center sliders."}
          </p>
        ),
      },
    ],
    [isVi],
  );

  const handleCopyFlora = (name: PixelFloraName) => {
    void copyToClipboard(`<PixelFlora name="${name}" size={32} />`);
    setCopiedFlora(name);
    playSound("confirm");
  };

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-8 sm:px-6 lg:py-12">
      {/* 1. HERO + DENSITY SWITCHER */}
      <section className="space-y-6 border-b-2 border-[var(--nb-border)]/40 pb-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">
            <SparklesIcon size={12} />
            <span>{t.world.badge}</span>
          </Badge>
          <Badge variant="outline">
            {DENSITY_LABELS[density].px} · {isVi ? DENSITY_LABELS[density].vi : DENSITY_LABELS[density].en}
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

      {/* 2. PIXEL WORLD STAGE */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="nb-font-display text-2xl font-bold leading-snug">{t.world.worldTitle}</h2>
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
          locale={isVi ? "vi" : "en"}
          location={isVi ? "Làng Pixel · Đà Lạt" : "Pixel Village · Kyoto"}
          interactive
          showControls
        />
      </section>

      {/* 3. PIXEL TERRARIUM + 25 PIXEL FLORA SPRITES */}
      <section id="terrarium" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="nb-font-display text-2xl font-bold">{t.world.terrariumTitle}</h2>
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
          animated
        />

        {/* 25 Flora Sprites Quick Copy Grid */}
        <div className="nb-frame space-y-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="nb-font-display text-lg font-bold">{t.world.floraGridTitle}</h3>
              <p className="text-xs text-[var(--nb-muted)]">{t.world.floraGridHint}</p>
            </div>
            {copiedFlora && (
              <Badge variant="success">
                <CheckIcon size={12} />
                <span>
                  {t.common.copied} &lt;PixelFlora name=&quot;{copiedFlora}&quot; size=&#123;32&#125; /&gt;
                </span>
              </Badge>
            )}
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
                  className={`nb-surface nb-interactive nb-font-display cursor-pointer px-2.5 py-1 text-[11px] font-bold uppercase ${
                    active ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""
                  }`}
                >
                  {isVi ? cat.vi : cat.en}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9">
            {visibleFlora.map((name) => {
              const meta = PIXEL_FLORA_META[name];
              const isCopied = copiedFlora === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => handleCopyFlora(name)}
                  className={`nb-surface nb-interactive flex cursor-pointer flex-col items-center justify-center gap-1.5 p-2.5 text-center ${
                    isCopied ? "border-[var(--nb-success)]!" : ""
                  }`}
                  title={`<PixelFlora name="${name}" size={32} />`}
                >
                  <PixelFlora name={name} size={32} />
                  <span className="w-full truncate text-[10px] font-bold">
                    {isVi ? meta.labelVi : meta.label}
                  </span>
                  <span className="w-full truncate font-mono text-[9px] text-[var(--nb-muted)]">
                    {name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. TACTILE PIXEL DELIGHT LAB */}
      <section id="tactile" className="space-y-6">
        <div className="space-y-1">
          <Badge variant="outline">TACTILE PIXEL DELIGHT</Badge>
          <h2 className="nb-font-display text-2xl font-bold">{t.world.tactileTitle}</h2>
          <p className="text-xs text-[var(--nb-muted)] sm:text-sm">{t.world.tactileSubtitle}</p>
        </div>

        {/* DotMatrixCard row (Teenage Engineering inspired) */}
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
            subtitle="v0.5.0"
            value="73"
            unit="ITEMS"
            chartType="bars"
            bars={[2, 3, 4, 5, 6, 7, 8, 9, 10, 10]}
            accent
            footerLeft="43 UI"
            footerRight="27 BLK"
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
                title={isVi ? "Ghi chú v0.5" : "Release Notes"}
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
              locale={isVi ? "vi" : "en"}
              interactive
            />
          </div>
        </div>
      </section>
    </div>
  );
}
