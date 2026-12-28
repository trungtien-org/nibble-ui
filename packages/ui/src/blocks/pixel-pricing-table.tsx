/**
 * @registry
 * name="pixel-pricing-table"
 * type="block"
 * title="Pixel Pricing Table"
 * description="Multi-tier pixel pricing grid with monthly/yearly toggle, savings badge, and highlighted popular plan."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* ========================================================================== */
/* Public Types                                                               */
/* ========================================================================== */

export type PricingBillingCycle = "monthly" | "yearly";
export type PricingLocale = "en" | "vi";

export interface PixelPricingFeature {
  id?: string;
  label: string;
  labelVi?: string;
  included: boolean;
}

export interface PixelPricingTier {
  id: string;
  name: string;
  nameVi?: string;
  tagline: string;
  taglineVi?: string;
  monthlyPrice: number;
  yearlyPrice: number;
  currencySymbol?: string;
  badge?: string;
  badgeVi?: string;
  popular?: boolean;
  ctaLabel?: string;
  ctaLabelVi?: string;
  features: PixelPricingFeature[];
}

export interface PixelPricingTableProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onSelect"> {
  /** Pricing tiers to display (defaults to `DEFAULT_PRICING_TIERS`). */
  tiers?: PixelPricingTier[];
  /** Controlled billing cycle. */
  billingCycle?: PricingBillingCycle;
  /** Initial billing cycle when uncontrolled. */
  defaultBillingCycle?: PricingBillingCycle;
  /** Called when the user switches between monthly and yearly billing. */
  onBillingCycleChange?: (cycle: PricingBillingCycle) => void;
  /** Controlled selected tier ID. */
  selectedTierId?: string | null;
  /** Called when the user clicks a tier's CTA button. */
  onSelectTier?: (tier: PixelPricingTier, billingCycle: PricingBillingCycle) => void;
  /** Discount percentage displayed in the yearly savings badge (default `20`). */
  yearlySavingsPercent?: number;
  /** Optional section heading. */
  title?: string;
  /** Optional section subtitle. */
  subtitle?: string;
  /** UI language (`en | vi`, default `en`). */
  locale?: PricingLocale;
}

/* ========================================================================== */
/* Default Demo Data (Strictly generic open-source retro defaults)            */
/* ========================================================================== */

export const DEFAULT_PRICING_TIERS: PixelPricingTier[] = [
  {
    id: "indie",
    name: "Indie",
    nameVi: "Indie",
    tagline: "For solo makers shipping their first retro side project.",
    taglineVi: "Dành cho lập trình viên cá nhân ra mắt dự án retro đầu tay.",
    monthlyPrice: 0,
    yearlyPrice: 0,
    currencySymbol: "$",
    ctaLabel: "Start Free",
    ctaLabelVi: "Bắt đầu miễn phí",
    features: [
      { id: "indie-1", label: "All 5 pixel themes (Light & Dark)", labelVi: "Đủ 5 chủ đề pixel (Sáng & Tối)", included: true },
      { id: "indie-2", label: "100+ open-source UI primitives", labelVi: "100+ component mã nguồn mở", included: true },
      { id: "indie-3", label: "1 active workspace", labelVi: "1 không gian làm việc", included: true },
      { id: "indie-4", label: "Community forum support", labelVi: "Hỗ trợ qua cộng đồng", included: true },
      { id: "indie-5", label: "Shared sprite & token library", labelVi: "Thư viện sprite & token dùng chung", included: false },
      { id: "indie-6", label: "Priority release channel", labelVi: "Kênh phát hành ưu tiên", included: false },
    ],
  },
  {
    id: "studio",
    name: "Studio",
    nameVi: "Studio",
    tagline: "For growing teams building polished pixel products together.",
    taglineVi: "Dành cho đội ngũ phát triển sản phẩm pixel chuyên nghiệp.",
    monthlyPrice: 20,
    yearlyPrice: 16,
    currencySymbol: "$",
    popular: true,
    badge: "POPULAR",
    badgeVi: "PHỔ BIẾN",
    ctaLabel: "Choose Studio",
    ctaLabelVi: "Chọn gói Studio",
    features: [
      { id: "studio-1", label: "Everything in Indie", labelVi: "Toàn bộ tính năng gói Indie", included: true },
      { id: "studio-2", label: "Unlimited workspaces & previews", labelVi: "Không giới hạn không gian & xem trước", included: true },
      { id: "studio-3", label: "Shared sprite & token library", labelVi: "Thư viện sprite & token dùng chung", included: true },
      { id: "studio-4", label: "Theme preset export (CSS / JSON)", labelVi: "Xuất bộ theme (CSS / JSON)", included: true },
      { id: "studio-5", label: "Email support within 24h", labelVi: "Hỗ trợ email trong 24 giờ", included: true },
      { id: "studio-6", label: "Dedicated onboarding quest", labelVi: "Buổi hướng dẫn triển khai riêng", included: false },
    ],
  },
  {
    id: "guild",
    name: "Guild",
    nameVi: "Guild",
    tagline: "For multi-squad organizations with custom branding needs.",
    taglineVi: "Dành cho tổ chức lớn cần tùy biến thương hiệu và quản trị.",
    monthlyPrice: 60,
    yearlyPrice: 48,
    currencySymbol: "$",
    badge: "TEAM",
    badgeVi: "ĐỘI NHÓM",
    ctaLabel: "Join Guild",
    ctaLabelVi: "Chọn gói Guild",
    features: [
      { id: "guild-1", label: "Everything in Studio", labelVi: "Toàn bộ tính năng gói Studio", included: true },
      { id: "guild-2", label: "Up to 25 seats included", labelVi: "Bao gồm tối đa 25 thành viên", included: true },
      { id: "guild-3", label: "Private registry mirror hosting", labelVi: "Lưu trữ registry nội bộ riêng", included: true },
      { id: "guild-4", label: "Custom pixel font & palette review", labelVi: "Đánh giá font pixel & bảng màu riêng", included: true },
      { id: "guild-5", label: "Priority release channel", labelVi: "Kênh phát hành ưu tiên", included: true },
      { id: "guild-6", label: "Dedicated onboarding quest", labelVi: "Buổi hướng dẫn triển khai riêng", included: true },
    ],
  },
];

/* ========================================================================== */
/* Localization                                                               */
/* ========================================================================== */

const COPY: Record<
  PricingLocale,
  {
    monthly: string;
    yearly: string;
    billingGroup: string;
    perMonth: string;
    billedYearly: string;
    billedMonthly: string;
    freeForever: string;
    popular: string;
    selected: string;
    included: string;
    notIncluded: string;
    selectFallback: string;
    selectedSummary: (tierName: string, cycleLabel: string) => string;
  }
> = {
  en: {
    monthly: "Monthly",
    yearly: "Yearly",
    billingGroup: "Billing cycle",
    perMonth: "/mo",
    billedYearly: "Billed yearly",
    billedMonthly: "Billed monthly",
    freeForever: "Free forever",
    popular: "POPULAR",
    selected: "Selected",
    included: "Included",
    notIncluded: "Not included",
    selectFallback: "Select Plan",
    selectedSummary: (tierName, cycleLabel) => `Selected ${tierName} (${cycleLabel})`,
  },
  vi: {
    monthly: "Theo tháng",
    yearly: "Theo năm",
    billingGroup: "Chu kỳ thanh toán",
    perMonth: "/tháng",
    billedYearly: "Thanh toán theo năm",
    billedMonthly: "Thanh toán theo tháng",
    freeForever: "Miễn phí mãi mãi",
    popular: "PHỔ BIẾN",
    selected: "Đã chọn",
    included: "Bao gồm",
    notIncluded: "Không bao gồm",
    selectFallback: "Chọn gói",
    selectedSummary: (tierName, cycleLabel) => `Đã chọn gói ${tierName} (${cycleLabel})`,
  },
};

/* ========================================================================== */
/* Crisp Inline Pixel Icons                                                   */
/* ========================================================================== */

function PixelCheckIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 12 12"
      width={14}
      height={14}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={cn("shrink-0 nb-pixelated", className)}
    >
      <rect x="9" y="2" width="2" height="2" />
      <rect x="7" y="4" width="2" height="2" />
      <rect x="5" y="6" width="2" height="2" />
      <rect x="3" y="8" width="2" height="2" />
      <rect x="1" y="6" width="2" height="2" />
    </svg>
  );
}

function PixelCrossIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 12 12"
      width={14}
      height={14}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={cn("shrink-0 nb-pixelated", className)}
    >
      <rect x="2" y="2" width="2" height="2" />
      <rect x="8" y="2" width="2" height="2" />
      <rect x="4" y="4" width="4" height="4" />
      <rect x="2" y="8" width="2" height="2" />
      <rect x="8" y="8" width="2" height="2" />
    </svg>
  );
}

function PixelStarTiny({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 10 10"
      width={11}
      height={11}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={cn("shrink-0 nb-pixelated", className)}
    >
      <rect x="4" y="0" width="2" height="10" />
      <rect x="0" y="4" width="10" height="2" />
      <rect x="2" y="2" width="6" height="6" />
    </svg>
  );
}

/* ========================================================================== */
/* PixelPricingTable                                                          */
/* ========================================================================== */

export function PixelPricingTable({
  tiers = DEFAULT_PRICING_TIERS,
  billingCycle: controlledCycle,
  defaultBillingCycle = "monthly",
  onBillingCycleChange,
  selectedTierId: controlledSelectedId,
  onSelectTier,
  yearlySavingsPercent = 20,
  title,
  subtitle,
  locale = "en",
  className,
  ...rest
}: PixelPricingTableProps) {
  const { playSound } = usePixelSound();
  const copy = COPY[locale];

  const [internalCycle, setInternalCycle] =
    React.useState<PricingBillingCycle>(defaultBillingCycle);
  const [internalSelectedId, setInternalSelectedId] = React.useState<
    string | null
  >(null);

  const billingCycle = controlledCycle ?? internalCycle;
  const selectedTierId =
    controlledSelectedId !== undefined
      ? controlledSelectedId
      : internalSelectedId;

  const isYearly = billingCycle === "yearly";

  const handleCycleChange = (next: PricingBillingCycle) => {
    if (next === billingCycle) return;
    playSound("toggle");
    if (controlledCycle === undefined) {
      setInternalCycle(next);
    }
    onBillingCycleChange?.(next);
  };

  const handleSelectTier = (tier: PixelPricingTier) => {
    playSound("equip");
    if (controlledSelectedId === undefined) {
      setInternalSelectedId(tier.id);
    }
    onSelectTier?.(tier, billingCycle);
  };

  const selectedTier = selectedTierId
    ? tiers.find((t) => t.id === selectedTierId)
    : undefined;

  return (
    <section
      data-slot="pixel-pricing-table"
      data-billing-cycle={billingCycle}
      className={cn("w-full min-w-0 space-y-5", className)}
      {...rest}
    >
      {/* Header & Billing Switch */}
      <div className="flex flex-col items-center gap-3 text-center">
        {title ? (
          <h2 className="nb-font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--nb-fg)]">
            {title}
          </h2>
        ) : null}
        {subtitle ? (
          <p className="max-w-xl text-xs sm:text-sm nb-font-mono text-[var(--nb-muted)] leading-relaxed">
            {subtitle}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <div
            role="group"
            aria-label={copy.billingGroup}
            data-slot="pricing-billing-toggle"
            className="inline-flex items-center p-1 nb-inset bg-[var(--nb-surface-alt)] gap-1"
          >
            <button
              type="button"
              data-slot="pricing-cycle-monthly"
              aria-pressed={!isYearly}
              onClick={() => handleCycleChange("monthly")}
              className={cn(
                "nb-interactive px-3 py-1.5 text-xs nb-font-mono font-bold border-2 transition-none",
                !isYearly
                  ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
                  : "border-transparent bg-transparent text-[var(--nb-muted)] hover:text-[var(--nb-fg)]",
              )}
            >
              {copy.monthly}
            </button>
            <button
              type="button"
              data-slot="pricing-cycle-yearly"
              aria-pressed={isYearly}
              onClick={() => handleCycleChange("yearly")}
              className={cn(
                "nb-interactive inline-flex items-center gap-1.5 px-3 py-1.5 text-xs nb-font-mono font-bold border-2 transition-none",
                isYearly
                  ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
                  : "border-transparent bg-transparent text-[var(--nb-muted)] hover:text-[var(--nb-fg)]",
              )}
            >
              <span>{copy.yearly}</span>
            </button>
          </div>

          <span
            data-slot="pricing-savings-badge"
            data-active={isYearly ? "true" : "false"}
            className={cn(
              "inline-flex items-center gap-1 px-2 py-1 text-[11px] nb-font-mono font-bold border-2 border-[var(--nb-border)] tabular-nums",
              isYearly
                ? "bg-[var(--nb-success)] text-[var(--nb-surface)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
                : "bg-[var(--nb-surface-alt)] text-[var(--nb-muted)]",
            )}
          >
            <span>-{yearlySavingsPercent}%</span>
          </span>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 items-stretch pt-2">
        {tiers.map((tier) => {
          const isPopular = Boolean(tier.popular);
          const isSelected = selectedTierId === tier.id;
          const displayName =
            locale === "vi" ? (tier.nameVi ?? tier.name) : tier.name;
          const displayTagline =
            locale === "vi" ? (tier.taglineVi ?? tier.tagline) : tier.tagline;
          const price = isYearly ? tier.yearlyPrice : tier.monthlyPrice;
          const currency = tier.currencySymbol ?? "$";
          const isFree = price === 0;
          const badgeLabel =
            locale === "vi"
              ? (tier.badgeVi ?? tier.badge ?? (isPopular ? copy.popular : undefined))
              : (tier.badge ?? (isPopular ? copy.popular : undefined));
          const ctaLabel = isSelected
            ? copy.selected
            : locale === "vi"
              ? (tier.ctaLabelVi ?? tier.ctaLabel ?? copy.selectFallback)
              : (tier.ctaLabel ?? copy.selectFallback);

          return (
            <article
              key={tier.id}
              data-slot="pricing-tier-card"
              data-tier-id={tier.id}
              data-popular={isPopular ? "true" : "false"}
              data-selected={isSelected ? "true" : "false"}
              className={cn(
                "relative flex flex-col min-w-0 p-5 nb-frame",
                isPopular
                  ? "border-[var(--nb-accent)] shadow-[4px_4px_0_0_var(--nb-accent)] bg-[var(--nb-surface)]"
                  : "bg-[var(--nb-surface)]",
                isSelected &&
                  !isPopular &&
                  "border-[var(--nb-accent)] shadow-[4px_4px_0_0_var(--nb-shadow-color)]",
              )}
            >
              {/* Popular / Tier Ribbon */}
              {badgeLabel ? (
                <div
                  data-slot="pricing-tier-badge"
                  className={cn(
                    "absolute -top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 text-[10px] nb-font-mono font-bold uppercase tracking-wider border-2 border-[var(--nb-border)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]",
                    isPopular
                      ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                  )}
                >
                  {isPopular ? <PixelStarTiny /> : null}
                  <span>{badgeLabel}</span>
                </div>
              ) : null}

              {/* Tier Name & Tagline */}
              <div className="space-y-1.5 pb-4 border-b-2 border-dashed border-[var(--nb-border)]">
                <h3 className="nb-font-display text-xl font-bold text-[var(--nb-fg)] tracking-wide">
                  {displayName}
                </h3>
                <p className="text-xs nb-font-mono text-[var(--nb-muted)] leading-relaxed min-h-[2.5rem]">
                  {displayTagline}
                </p>
              </div>

              {/* Price Readout */}
              <div className="py-4 space-y-1">
                <div className="flex items-baseline gap-1 min-w-0">
                  <span
                    data-slot="pricing-tier-price"
                    className="nb-font-display text-4xl font-bold tabular-nums text-[var(--nb-fg)] leading-none"
                  >
                    {currency}
                    {price}
                  </span>
                  <span className="text-xs nb-font-mono text-[var(--nb-muted)]">
                    {copy.perMonth}
                  </span>
                  {isYearly && !isFree && tier.monthlyPrice > tier.yearlyPrice ? (
                    <span className="ml-1.5 text-xs nb-font-mono text-[var(--nb-muted)] line-through tabular-nums">
                      {currency}
                      {tier.monthlyPrice}
                    </span>
                  ) : null}
                </div>
                <p className="text-[11px] nb-font-mono text-[var(--nb-muted)]">
                  {isFree
                    ? copy.freeForever
                    : isYearly
                      ? copy.billedYearly
                      : copy.billedMonthly}
                </p>
              </div>

              {/* Feature List */}
              <ul className="flex-1 space-y-2.5 pb-5">
                {tier.features.map((feature, idx) => {
                  const featureText =
                    locale === "vi"
                      ? (feature.labelVi ?? feature.label)
                      : feature.label;
                  return (
                    <li
                      key={feature.id ?? `${tier.id}-f-${idx}`}
                      className={cn(
                        "flex items-start gap-2 text-xs nb-font-mono leading-snug",
                        feature.included
                          ? "text-[var(--nb-fg)]"
                          : "text-[var(--nb-muted)] line-through opacity-70",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5",
                          feature.included
                            ? "text-[var(--nb-success)]"
                            : "text-[var(--nb-muted)]",
                        )}
                      >
                        {feature.included ? (
                          <PixelCheckIcon />
                        ) : (
                          <PixelCrossIcon />
                        )}
                        <span className="sr-only">
                          {feature.included ? copy.included : copy.notIncluded}:{" "}
                        </span>
                      </span>
                      <span className="min-w-0 break-words">{featureText}</span>
                    </li>
                  );
                })}
              </ul>

              {/* CTA Button */}
              <button
                type="button"
                data-slot="pricing-tier-cta"
                aria-pressed={isSelected}
                onClick={() => handleSelectTier(tier)}
                className={cn(
                  "nb-interactive w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs nb-font-mono font-bold uppercase tracking-wider border-[var(--nb-border-width)] border-[var(--nb-border)] shadow-[var(--nb-shadow-offset)_var(--nb-shadow-offset)_0_0_var(--nb-shadow-color)]",
                  isSelected
                    ? "bg-[var(--nb-success)] text-[var(--nb-surface)]"
                    : isPopular
                      ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] hover:bg-[var(--nb-accent)] hover:text-[var(--nb-accent-fg)]",
                )}
              >
                {isSelected ? <PixelCheckIcon /> : null}
                <span>{ctaLabel}</span>
              </button>
            </article>
          );
        })}
      </div>

      {/* Selected Plan Feedback Bar */}
      {selectedTier ? (
        <div
          role="status"
          aria-live="polite"
          data-slot="pricing-selected-banner"
          className="nb-inset flex items-center justify-center gap-2 px-3 py-2 text-xs nb-font-mono font-bold text-[var(--nb-success)] bg-[var(--nb-surface-alt)]"
        >
          <PixelCheckIcon />
          <span>
            {copy.selectedSummary(
              locale === "vi"
                ? (selectedTier.nameVi ?? selectedTier.name)
                : selectedTier.name,
              isYearly ? copy.yearly : copy.monthly,
            )}
          </span>
        </div>
      ) : null}
    </section>
  );
}
