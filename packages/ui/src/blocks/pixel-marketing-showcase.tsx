/**
 * @registry
 * name="pixel-marketing-showcase"
 * type="block"
 * title="Pixel Feature Bento & Testimonials"
 * description="Asymmetric pixel feature bento grid and 8-bit star-rated customer testimonial wall."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* ========================================================================== */
/* Public Types                                                               */
/* ========================================================================== */

export type MarketingLocale = "en" | "vi";
export type BentoMotif = "grid" | "chip" | "spark" | "shield" | "wave" | "compass";
export type BentoSpan = 2 | 3 | 4 | 6;

export interface FeatureBentoItem {
  id: string;
  category: string;
  categoryVi?: string;
  title: string;
  titleVi?: string;
  description: string;
  descriptionVi?: string;
  metric?: string;
  metricLabel?: string;
  metricLabelVi?: string;
  motif?: BentoMotif;
  span?: BentoSpan;
  featured?: boolean;
}

export interface PixelFeatureBentoProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onSelect"> {
  /** Bento cards to display (defaults to `DEFAULT_FEATURE_BENTO`). */
  items?: FeatureBentoItem[];
  /** Optional click handler to make bento cards interactive. */
  onSelectItem?: (item: FeatureBentoItem) => void;
  /** Optional currently selected card ID. */
  selectedId?: string | null;
  /** Optional section heading. */
  title?: string;
  /** Optional section subtitle. */
  subtitle?: string;
  /** UI language (`en | vi`, default `en`). */
  locale?: MarketingLocale;
}

export interface PixelTestimonialItem {
  id: string;
  author: string;
  handle: string;
  role: string;
  roleVi?: string;
  quote: string;
  quoteVi?: string;
  rating: number;
  tag: string;
  tagVi?: string;
  verified?: boolean;
  avatarColor?: string;
}

export interface PixelTestimonialWallProps
  extends React.HTMLAttributes<HTMLElement> {
  /** Testimonial cards to display (defaults to `DEFAULT_TESTIMONIALS`). */
  items?: PixelTestimonialItem[];
  /** Show interactive tag & rating filter controls. Default `true`. */
  showFilters?: boolean;
  /** Optional section heading. */
  title?: string;
  /** Optional section subtitle. */
  subtitle?: string;
  /** UI language (`en | vi`, default `en`). */
  locale?: MarketingLocale;
}

/* ========================================================================== */
/* Default Demo Data                                                          */
/* ========================================================================== */

export const DEFAULT_FEATURE_BENTO: FeatureBentoItem[] = [
  {
    id: "component-library",
    category: "Library",
    categoryVi: "Thư viện",
    title: "Unified Multi-Era Component Kit",
    titleVi: "Bộ Component Đa Thời Kỳ Đồng Nhất",
    description:
      "Ship dialogs, dashboards, editors, and landing blocks from one strict TypeScript API with zero layout drift.",
    descriptionVi:
      "Xây dựng hộp thoại, bảng điều khiển, trình biên tập và khối landing từ một API TypeScript đồng nhất.",
    metric: "100+",
    metricLabel: "primitives & blocks",
    metricLabelVi: "component & khối",
    motif: "grid",
    span: 4,
    featured: true,
  },
  {
    id: "runtime-speed",
    category: "Performance",
    categoryVi: "Hiệu năng",
    title: "Zero Runtime Theme Overhead",
    titleVi: "Đổi Theme Không Tốn Chi Phí",
    description:
      "Pure CSS custom properties swap 5 eras × Light/Dark instantly with no JS re-renders.",
    descriptionVi:
      "Biến CSS thuần chuyển đổi 5 giao diện × Sáng/Tối tức thì mà không render lại React.",
    metric: "0ms",
    metricLabel: "CSS token swap",
    metricLabelVi: "chuyển đổi CSS",
    motif: "spark",
    span: 2,
  },
  {
    id: "crisp-graphics",
    category: "Rendering",
    categoryVi: "Đồ họa",
    title: "Hi-Res Pixel Precision",
    titleVi: "Chuẩn Nét Pixel Độ Phân Giải Cao",
    description:
      "Integer-aligned SVG motifs and crisp nearest-neighbor rendering across retina and 4K displays.",
    descriptionVi:
      "Họa tiết SVG căn theo lưới nguyên và hiển thị sắc nét trên mọi màn hình retina & 4K.",
    metric: "64-BIT",
    metricLabel: "crisp edge fidelity",
    metricLabelVi: "độ sắc nét viền",
    motif: "chip",
    span: 2,
  },
  {
    id: "a11y-ready",
    category: "Accessibility",
    categoryVi: "Trợ năng",
    title: "Keyboard & Screen-Reader Ready",
    titleVi: "Hỗ Trợ Bàn Phím & Trình Đọc",
    description:
      "Built-in focus-visible rings, ARIA state labels, and prefers-reduced-motion fallbacks on every interactive control.",
    descriptionVi:
      "Tích hợp sẵn vòng focus-visible, nhãn ARIA và chế độ giảm chuyển động trên mọi thao tác.",
    metric: "AA+",
    metricLabel: "keyboard first",
    metricLabelVi: "ưu tiên bàn phím",
    motif: "shield",
    span: 4,
  },
  {
    id: "sound-engine",
    category: "Audio",
    categoryVi: "Âm thanh",
    title: "Opt-In Chiptune Feedback",
    titleVi: "Hiệu Ứng Âm Thanh 8-Bit Tùy Chọn",
    description:
      "Lightweight Web Audio synthesizer triggers subtle clicks, confirms, and errors only when enabled.",
    descriptionVi:
      "Bộ tổng hợp Web Audio siêu nhẹ phát tiếng click, xác nhận và cảnh báo chỉ khi người dùng bật.",
    metric: "11",
    metricLabel: "SFX presets",
    metricLabelVi: "mẫu âm thanh",
    motif: "wave",
    span: 3,
  },
  {
    id: "bilingual",
    category: "Localization",
    categoryVi: "Đa ngôn ngữ",
    title: "Clean EN / VI Pixel Typography",
    titleVi: "Kiểu Chữ Pixel EN / VI Rõ Nét",
    description:
      "Tested diacritic spacing and flexible mobile wrapping keep Vietnamese and English UI crisp at 360px.",
    descriptionVi:
      "Dấu tiếng Việt và tiếng Anh được căn khoảng cách chuẩn, gọn gàng ngay cả trên màn hình 360px.",
    metric: "EN/VI",
    metricLabel: "built-in locale",
    metricLabelVi: "hỗ trợ song ngữ",
    motif: "compass",
    span: 3,
  },
];

export const DEFAULT_TESTIMONIALS: PixelTestimonialItem[] = [
  {
    id: "rev-mira",
    author: "Mira Sato",
    handle: "@mirapixel",
    role: "Indie Game Dev",
    roleVi: "Nhà phát triển game Indie",
    quote:
      "We swapped out six custom CSS sheets for one pixel token file. Our devlog and storefront finally look cohesive.",
    quoteVi:
      "Chúng tôi thay sáu file CSS rời rạc bằng một bộ token pixel duy nhất. Trang devlog và cửa hàng đồng bộ hẳn.",
    rating: 5,
    tag: "GameDev",
    tagVi: "Làm game",
    verified: true,
    avatarColor: "#d93025",
  },
  {
    id: "rev-devon",
    author: "Devon Brooks",
    handle: "@voxeldev",
    role: "Frontend Architect",
    roleVi: "Kiến trúc sư Frontend",
    quote:
      "Keyboard shortcuts, focus rings, and strict TypeScript props are rare in retro kits. Everything drops right into React 19.",
    quoteVi:
      "Phím tắt, vòng focus và TypeScript strict rất hiếm thấy ở UI retro. Tích hợp vào React 19 cực kỳ mượt.",
    rating: 5,
    tag: "Engineering",
    tagVi: "Kỹ thuật",
    verified: true,
    avatarColor: "#1565c0",
  },
  {
    id: "rev-linh",
    author: "Linh Tran",
    handle: "@linh8bit",
    role: "Product Designer",
    roleVi: "Thiết kế sản phẩm",
    quote:
      "Vietnamese diacritics stay sharp and readable in both light and dark modes. Zero awkward clipping on mobile.",
    quoteVi:
      "Dấu tiếng Việt hiển thị sắc nét và dễ đọc ở cả chế độ sáng lẫn tối. Không hề bị cắt chữ trên điện thoại.",
    rating: 5,
    tag: "Design",
    tagVi: "Thiết kế",
    verified: true,
    avatarColor: "#1b7f46",
  },
  {
    id: "rev-tomas",
    author: "Tomas Vega",
    handle: "@tomasretro",
    role: "Full-Stack Maker",
    roleVi: "Lập trình viên Full-Stack",
    quote:
      "Built our whole billing page and auth modal over a weekend. The 8-bit toggle audio made stakeholders smile.",
    quoteVi:
      "Hoàn thiện cả trang bảng giá và đăng nhập chỉ trong một cuối tuần. Âm thanh 8-bit khiến cả nhóm thích thú.",
    rating: 4,
    tag: "SaaS",
    tagVi: "SaaS",
    verified: true,
    avatarColor: "#b45309",
  },
  {
    id: "rev-hana",
    author: "Hana Kim",
    handle: "@hanasprite",
    role: "UI Animator",
    roleVi: "Chuyên viên hoạt ảnh UI",
    quote:
      "Respecting reduced motion while keeping crisp pixel transitions is such a thoughtful detail. My favorite retro system.",
    quoteVi:
      "Tôn trọng tùy chọn giảm chuyển động mà vẫn giữ nét chuyển cảnh pixel sắc sảo. Bộ UI retro tôi thích nhất.",
    rating: 5,
    tag: "Design",
    tagVi: "Thiết kế",
    verified: true,
    avatarColor: "#6d28d9",
  },
  {
    id: "rev-alex",
    author: "Alex Mercer",
    handle: "@guildlead",
    role: "Tech Lead",
    roleVi: "Trưởng nhóm kỹ thuật",
    quote:
      "Switching between Win98 and Neo presets for internal dashboards gave each tool its own personality instantly.",
    quoteVi:
      "Chuyển giữa Win98 và Neo giúp từng bảng điều khiển nội bộ mang cá tính riêng chỉ bằng một thuộc tính.",
    rating: 4,
    tag: "Engineering",
    tagVi: "Kỹ thuật",
    verified: false,
    avatarColor: "#0f766e",
  },
];

/* ========================================================================== */
/* Localization                                                               */
/* ========================================================================== */

const COPY: Record<
  MarketingLocale,
  {
    allTags: string;
    allRatings: string;
    fiveStarOnly: string;
    fourStarPlus: string;
    verified: string;
    emptyState: string;
    resetFilters: string;
    starsLabel: (count: number) => string;
    filterGroupLabel: string;
  }
> = {
  en: {
    allTags: "All",
    allRatings: "All ratings",
    fiveStarOnly: "5★ only",
    fourStarPlus: "4★+",
    verified: "VERIFIED",
    emptyState: "No testimonials match the active filter.",
    resetFilters: "Reset filters",
    starsLabel: (count) => `${count} out of 5 stars`,
    filterGroupLabel: "Filter testimonials",
  },
  vi: {
    allTags: "Tất cả",
    allRatings: "Mọi đánh giá",
    fiveStarOnly: "Chỉ 5★",
    fourStarPlus: "Từ 4★",
    verified: "XÁC THỰC",
    emptyState: "Không có đánh giá nào khớp với bộ lọc hiện tại.",
    resetFilters: "Đặt lại bộ lọc",
    starsLabel: (count) => `${count} trên 5 sao`,
    filterGroupLabel: "Lọc đánh giá",
  },
};

/* ========================================================================== */
/* Crisp Inline Pixel Motifs & Icons                                          */
/* ========================================================================== */

function PixelMotifBadge({
  motif = "grid",
  featured = false,
}: {
  motif?: BentoMotif;
  featured?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex items-center justify-center w-9 h-9 shrink-0 border-2 border-[var(--nb-border)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]",
        featured
          ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
          : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
      )}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 12 12"
        width={18}
        height={18}
        fill="currentColor"
        shapeRendering="crispEdges"
        className="nb-pixelated"
      >
        {motif === "grid" ? (
          <>
            <rect x="1" y="1" width="4" height="4" />
            <rect x="7" y="1" width="4" height="4" />
            <rect x="1" y="7" width="4" height="4" />
            <rect x="7" y="7" width="4" height="4" />
          </>
        ) : motif === "chip" ? (
          <>
            <rect x="3" y="3" width="6" height="6" />
            <rect x="4" y="0" width="1" height="3" />
            <rect x="7" y="0" width="1" height="3" />
            <rect x="4" y="9" width="1" height="3" />
            <rect x="7" y="9" width="1" height="3" />
            <rect x="0" y="4" width="3" height="1" />
            <rect x="0" y="7" width="3" height="1" />
            <rect x="9" y="4" width="3" height="1" />
            <rect x="9" y="7" width="3" height="1" />
          </>
        ) : motif === "spark" ? (
          <>
            <rect x="5" y="0" width="2" height="12" />
            <rect x="0" y="5" width="12" height="2" />
            <rect x="3" y="3" width="6" height="6" />
          </>
        ) : motif === "shield" ? (
          <>
            <rect x="2" y="1" width="8" height="6" />
            <rect x="3" y="7" width="6" height="2" />
            <rect x="4" y="9" width="4" height="1" />
            <rect x="5" y="10" width="2" height="1" />
          </>
        ) : motif === "wave" ? (
          <>
            <rect x="1" y="6" width="2" height="4" />
            <rect x="4" y="3" width="2" height="7" />
            <rect x="7" y="5" width="2" height="5" />
            <rect x="10" y="2" width="1" height="8" />
          </>
        ) : (
          <>
            <rect x="5" y="1" width="2" height="10" />
            <rect x="1" y="5" width="10" height="2" />
            <rect x="2" y="2" width="2" height="2" />
            <rect x="8" y="8" width="2" height="2" />
          </>
        )}
      </svg>
    </span>
  );
}

function PixelStar({ filled }: { filled: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 10 10"
      width={14}
      height={14}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={cn(
        "shrink-0 nb-pixelated",
        filled ? "text-[var(--nb-warning)]" : "text-[var(--nb-muted)] opacity-35",
      )}
    >
      <rect x="4" y="0" width="2" height="2" fill="currentColor" />
      <rect x="3" y="2" width="4" height="2" fill="currentColor" />
      <rect x="0" y="3" width="10" height="2" fill="currentColor" />
      <rect x="1" y="5" width="8" height="2" fill="currentColor" />
      <rect x="2" y="7" width="2" height="2" fill="currentColor" />
      <rect x="6" y="7" width="2" height="2" fill="currentColor" />
      <rect x="1" y="8" width="2" height="2" fill="currentColor" />
      <rect x="7" y="8" width="2" height="2" fill="currentColor" />
    </svg>
  );
}

function PixelVerifiedCheck() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 10 10"
      width={10}
      height={10}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="shrink-0 nb-pixelated"
    >
      <rect x="8" y="1" width="2" height="2" />
      <rect x="6" y="3" width="2" height="2" />
      <rect x="4" y="5" width="2" height="2" />
      <rect x="2" y="6" width="2" height="2" />
      <rect x="0" y="4" width="2" height="2" />
    </svg>
  );
}

const SPAN_CLASSES: Record<BentoSpan, string> = {
  2: "lg:col-span-2",
  3: "lg:col-span-3",
  4: "lg:col-span-4",
  6: "lg:col-span-6",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/* ========================================================================== */
/* PixelFeatureBento                                                          */
/* ========================================================================== */

export function PixelFeatureBento({
  items = DEFAULT_FEATURE_BENTO,
  onSelectItem,
  selectedId = null,
  title,
  subtitle,
  locale = "en",
  className,
  ...rest
}: PixelFeatureBentoProps) {
  const { playSound } = usePixelSound();

  return (
    <section
      data-slot="pixel-feature-bento"
      className={cn("w-full min-w-0 space-y-4", className)}
      {...rest}
    >
      {title || subtitle ? (
        <div className="space-y-1.5">
          {title ? (
            <h2 className="nb-font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--nb-fg)]">
              {title}
            </h2>
          ) : null}
          {subtitle ? (
            <p className="max-w-2xl text-xs sm:text-sm nb-font-mono text-[var(--nb-muted)] leading-relaxed">
              {subtitle}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-stretch">
        {items.map((item) => {
          const span = item.span ?? 3;
          const isSelected = selectedId === item.id;
          const isFeatured = Boolean(item.featured);
          const categoryText =
            locale === "vi" ? (item.categoryVi ?? item.category) : item.category;
          const titleText =
            locale === "vi" ? (item.titleVi ?? item.title) : item.title;
          const descText =
            locale === "vi"
              ? (item.descriptionVi ?? item.description)
              : item.description;
          const metricLabelText =
            locale === "vi"
              ? (item.metricLabelVi ?? item.metricLabel)
              : item.metricLabel;

          const cardClassName = cn(
            "nb-frame flex flex-col justify-between gap-4 min-w-0 p-4 sm:p-5 text-left h-full",
            SPAN_CLASSES[span],
            isFeatured && "border-[var(--nb-accent)] shadow-[4px_4px_0_0_var(--nb-accent)]",
            isSelected && "ring-2 ring-[var(--nb-accent)] ring-offset-2 ring-offset-[var(--nb-bg)]",
            onSelectItem && "nb-interactive",
          );

          const cardContent = (
            <>
              <div className="space-y-3 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <span
                    data-slot="bento-category-pill"
                    className={cn(
                      "inline-flex items-center px-2 py-0.5 text-[10px] nb-font-mono font-bold uppercase tracking-wider border-2 border-[var(--nb-border)]",
                      isFeatured
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                    )}
                  >
                    {categoryText}
                  </span>
                  <PixelMotifBadge motif={item.motif} featured={isFeatured} />
                </div>

                <div className="space-y-1.5 min-w-0">
                  <h3 className="nb-font-display text-lg sm:text-xl font-bold text-[var(--nb-fg)] leading-snug break-words">
                    {titleText}
                  </h3>
                  <p className="text-xs nb-font-mono text-[var(--nb-muted)] leading-relaxed break-words">
                    {descText}
                  </p>
                </div>
              </div>

              {item.metric ? (
                <div className="pt-3 border-t-2 border-dashed border-[var(--nb-border)] flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span
                    data-slot="bento-metric"
                    className={cn(
                      "nb-font-display text-2xl sm:text-3xl font-bold tabular-nums leading-none",
                      isFeatured ? "text-[var(--nb-accent)]" : "text-[var(--nb-fg)]",
                    )}
                  >
                    {item.metric}
                  </span>
                  {metricLabelText ? (
                    <span className="text-[11px] nb-font-mono text-[var(--nb-muted)]">
                      {metricLabelText}
                    </span>
                  ) : null}
                </div>
              ) : null}
            </>
          );

          if (onSelectItem) {
            return (
              <button
                key={item.id}
                type="button"
                data-slot="bento-card"
                data-item-id={item.id}
                data-span={span}
                aria-pressed={isSelected}
                onClick={() => {
                  playSound("blip");
                  onSelectItem(item);
                }}
                className={cardClassName}
              >
                {cardContent}
              </button>
            );
          }

          return (
            <article
              key={item.id}
              data-slot="bento-card"
              data-item-id={item.id}
              data-span={span}
              className={cardClassName}
            >
              {cardContent}
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* ========================================================================== */
/* PixelTestimonialWall                                                       */
/* ========================================================================== */

type MinRatingFilter = 0 | 4 | 5;

export function PixelTestimonialWall({
  items = DEFAULT_TESTIMONIALS,
  showFilters = true,
  title,
  subtitle,
  locale = "en",
  className,
  ...rest
}: PixelTestimonialWallProps) {
  const { playSound } = usePixelSound();
  const copy = COPY[locale];

  const [activeTag, setActiveTag] = React.useState<string>("all");
  const [minRating, setMinRating] = React.useState<MinRatingFilter>(0);

  const uniqueTags = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const item of items) {
      if (!map.has(item.tag)) {
        map.set(item.tag, locale === "vi" ? (item.tagVi ?? item.tag) : item.tag);
      }
    }
    return Array.from(map.entries());
  }, [items, locale]);

  const filteredItems = React.useMemo(() => {
    return items.filter((item) => {
      if (activeTag !== "all" && item.tag !== activeTag) return false;
      if (item.rating < minRating) return false;
      return true;
    });
  }, [items, activeTag, minRating]);

  const handleTagClick = (tag: string) => {
    playSound("toggle");
    setActiveTag(tag);
  };

  const handleRatingClick = (rating: MinRatingFilter) => {
    playSound("toggle");
    setMinRating(rating);
  };

  const handleReset = () => {
    playSound("click");
    setActiveTag("all");
    setMinRating(0);
  };

  return (
    <section
      data-slot="pixel-testimonial-wall"
      className={cn("w-full min-w-0 space-y-4", className)}
      {...rest}
    >
      {title || subtitle ? (
        <div className="space-y-1.5">
          {title ? (
            <h2 className="nb-font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--nb-fg)]">
              {title}
            </h2>
          ) : null}
          {subtitle ? (
            <p className="max-w-2xl text-xs sm:text-sm nb-font-mono text-[var(--nb-muted)] leading-relaxed">
              {subtitle}
            </p>
          ) : null}
        </div>
      ) : null}

      {/* Filter Bar */}
      {showFilters ? (
        <div
          role="group"
          aria-label={copy.filterGroupLabel}
          data-slot="testimonial-filters"
          className="flex flex-wrap items-center justify-between gap-2 pb-1"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-slot="testimonial-tag-all"
              aria-pressed={activeTag === "all"}
              onClick={() => handleTagClick("all")}
              className={cn(
                "nb-interactive px-2.5 py-1 text-[11px] nb-font-mono font-bold border-2 border-[var(--nb-border)]",
                activeTag === "all"
                  ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
                  : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
              )}
            >
              {copy.allTags}
            </button>
            {uniqueTags.map(([rawTag, displayLabel]) => (
              <button
                key={rawTag}
                type="button"
                data-slot={`testimonial-tag-${rawTag.toLowerCase()}`}
                aria-pressed={activeTag === rawTag}
                onClick={() => handleTagClick(rawTag)}
                className={cn(
                  "nb-interactive px-2.5 py-1 text-[11px] nb-font-mono font-bold border-2 border-[var(--nb-border)]",
                  activeTag === rawTag
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
                    : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                )}
              >
                {displayLabel}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {([
              [0, copy.allRatings],
              [4, copy.fourStarPlus],
              [5, copy.fiveStarOnly],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                data-slot={`testimonial-rating-${value}`}
                aria-pressed={minRating === value}
                onClick={() => handleRatingClick(value)}
                className={cn(
                  "nb-interactive px-2.5 py-1 text-[11px] nb-font-mono font-bold border-2 border-[var(--nb-border)]",
                  minRating === value
                    ? "bg-[var(--nb-fg)] text-[var(--nb-bg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-muted)]",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Review Cards Grid */}
      {filteredItems.length === 0 ? (
        <div
          data-slot="testimonial-empty"
          className="nb-inset p-6 text-center space-y-3 bg-[var(--nb-surface-alt)]"
        >
          <p className="text-xs nb-font-mono text-[var(--nb-muted)]">
            {copy.emptyState}
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="nb-interactive px-3 py-1.5 text-xs nb-font-mono font-bold border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
          >
            {copy.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {filteredItems.map((item) => {
            const clampedRating = Math.max(1, Math.min(5, Math.round(item.rating)));
            const quoteText =
              locale === "vi" ? (item.quoteVi ?? item.quote) : item.quote;
            const roleText =
              locale === "vi" ? (item.roleVi ?? item.role) : item.role;
            const tagText =
              locale === "vi" ? (item.tagVi ?? item.tag) : item.tag;

            return (
              <article
                key={item.id}
                data-slot="testimonial-card"
                data-rating={clampedRating}
                className="nb-frame flex flex-col justify-between gap-4 min-w-0 p-4 sm:p-5 bg-[var(--nb-surface)]"
              >
                <div className="space-y-3 min-w-0">
                  {/* Star Rating + Tag */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div
                      role="img"
                      aria-label={copy.starsLabel(clampedRating)}
                      className="inline-flex items-center gap-0.5"
                    >
                      {[1, 2, 3, 4, 5].map((starIndex) => (
                        <PixelStar
                          key={starIndex}
                          filled={starIndex <= clampedRating}
                        />
                      ))}
                    </div>
                    <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] nb-font-mono font-bold border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]">
                      {tagText}
                    </span>
                  </div>

                  {/* Quote */}
                  <blockquote className="text-xs sm:text-[13px] nb-font-mono text-[var(--nb-fg)] leading-relaxed break-words">
                    “{quoteText}”
                  </blockquote>
                </div>

                {/* Author Footer */}
                <div className="pt-3 border-t-2 border-dashed border-[var(--nb-border)] flex items-center gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    style={
                      item.avatarColor
                        ? {
                            backgroundColor: item.avatarColor,
                            color: "#fffdf5",
                          }
                        : undefined
                    }
                    className={cn(
                      "inline-flex items-center justify-center w-9 h-9 shrink-0 border-2 border-[var(--nb-border)] nb-font-display text-xs font-bold shadow-[2px_2px_0_0_var(--nb-shadow-color)]",
                      !item.avatarColor &&
                        "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]",
                    )}
                  >
                    {getInitials(item.author)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      <span className="text-xs nb-font-mono font-bold text-[var(--nb-fg)] truncate">
                        {item.author}
                      </span>
                      {item.verified ? (
                        <span
                          data-slot="testimonial-verified-badge"
                          className="inline-flex items-center gap-0.5 px-1 py-0.5 text-[9px] nb-font-mono font-bold uppercase leading-none border border-[var(--nb-border)] bg-[var(--nb-success)] text-[var(--nb-surface)] shrink-0"
                        >
                          <PixelVerifiedCheck />
                          <span>{copy.verified}</span>
                        </span>
                      ) : null}
                    </div>
                    <div className="text-[11px] nb-font-mono text-[var(--nb-muted)] truncate">
                      {item.handle} · {roleText}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
