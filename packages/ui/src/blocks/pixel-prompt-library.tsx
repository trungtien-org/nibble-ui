/**
 * @registry
 * name="pixel-prompt-library"
 * type="block"
 * title="Pixel Prompt Library"
 * description="Adapt structured pixel art and UI prompts with bit-depth, lighting, and palette controls."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type PixelPromptCategory = "landscape" | "sprite" | "lighting" | "ui";
export type PixelPromptBitDepth = "8-bit" | "16-bit" | "32-bit" | "64-bit";
export type PixelPromptLighting = "dawn" | "noon" | "golden-hour" | "midnight";
export type PixelPromptDithering = "bayer-4x4" | "clean-cel" | "ordered-stipple";
export type PixelPromptPalette = "sakura" | "gameboy" | "neon-tokyo" | "alpine";
export type PixelPromptLocale = "en" | "vi";

export interface PixelPromptModifiers {
  bitDepth: PixelPromptBitDepth;
  lighting: PixelPromptLighting;
  dithering: PixelPromptDithering;
  palette: PixelPromptPalette;
}

export interface PixelPromptTemplate {
  id: string;
  category: PixelPromptCategory;
  skillSlug: string;
  title: { en: string; vi: string };
  summary: { en: string; vi: string };
  subject: { en: string; vi: string };
  composition: { en: string; vi: string };
}

export interface PixelPromptLibraryProps {
  /** Initial category filter (default `all`). */
  defaultCategory?: "all" | PixelPromptCategory;
  /** Initial modifier values. */
  defaultModifiers?: Partial<PixelPromptModifiers>;
  /** Callback fired when the user clicks Copy/Use Prompt. */
  onSelectPrompt?: (prompt: string, template: PixelPromptTemplate) => void;
  /** UI language (`en | vi`, default `en`). */
  locale?: PixelPromptLocale;
  /** Optional className for the root container. */
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Templates & Modifier Options                                               */
/* -------------------------------------------------------------------------- */

export const PIXEL_PROMPT_TEMPLATES: readonly PixelPromptTemplate[] = [
  {
    id: "cloud-ridge-shrine",
    category: "landscape",
    skillSlug: "nbl-pixel-dither",
    title: { en: "Cloud Ridge Shrine", vi: "Đền Trên Đỉnh Mây" },
    summary: {
      en: "Layered mountain vista with stepped sky bands and distant lanterns.",
      vi: "Cảnh núi nhiều lớp với bầu trời phân tầng và đèn lồng xa xăm.",
    },
    subject: {
      en: "tiered wooden mountain shrine above rolling sea of clouds",
      vi: "ngôi đền gỗ nhiều tầng trên biển mây bồng bềnh",
    },
    composition: {
      en: "3-plane parallax horizon, crisp stone stairs, atmospheric haze",
      vi: "đường chân trời parallax 3 lớp, bậc đá sắc nét, sương mờ xa",
    },
  },
  {
    id: "harbor-rail-crossing",
    category: "landscape",
    skillSlug: "nbl-living-stamps",
    title: { en: "Harbor Rail Crossing", vi: "Đường Ray Ven Cảng" },
    summary: {
      en: "Coastal tram crossing beside mirror-snapped harbor ripples.",
      vi: "Trạm tàu ven biển bên mặt nước cảng phản chiếu từng vạch pixel.",
    },
    subject: {
      en: "vintage coastal rail crossing overlooking wooden fishing pier",
      vi: "giao lộ tàu ven biển nhìn ra cầu tàu đánh cá bằng gỗ",
    },
    composition: {
      en: "wide 16:9 canvas, integer-snapped water reflection, anchored props",
      vi: "khung 16:9 rộng, phản chiếu nước neo theo pixel nguyên",
    },
  },
  {
    id: "courier-slime-sheet",
    category: "sprite",
    skillSlug: "nbl-bit-depth-art",
    title: { en: "Courier Slime Sheet", vi: "Sprite Slime Đưa Thư" },
    summary: {
      en: "Readable 32×32 mascot sprite sheet with colored outlines.",
      vi: "Bộ sprite linh vật 32×32 dễ đọc với viền màu hue-shift.",
    },
    subject: {
      en: "tiny satchel-wearing slime courier holding a sealed pixel letter",
      vi: "bé slime đưa thư đeo túi nhỏ cầm phong thư pixel đóng dấu",
    },
    composition: {
      en: "4-frame idle & bounce cycle, colored outline, zero mixels",
      vi: "chu kỳ 4 frame đứng yên & nhún nhảy, viền màu, không mixel",
    },
  },
  {
    id: "lantern-shopkeeper",
    category: "sprite",
    skillSlug: "nbl-pixel-motion",
    title: { en: "Lantern Shopkeeper", vi: "Chủ Tiệm Đèn Lồng" },
    summary: {
      en: "Cozy NPC character with rhythmic cape sway and warm glow.",
      vi: "Nhân vật NPC ấm cúng với tà áo lay nhẹ và ánh đèn dịu.",
    },
    subject: {
      en: "cloaked fox merchant tending a glowing paper lantern cart",
      vi: "cáo thương nhân khoác áo choàng bên xe đèn lồng giấy tỏa sáng",
    },
    composition: {
      en: "clean 48×48 character portrait, breathing loop, soft rim light",
      vi: "chân dung 48×48 rõ nét, hoạt ảnh thở nhịp nhàng, ánh viền dịu",
    },
  },
  {
    id: "storm-forge-sparks",
    category: "lighting",
    skillSlug: "nbl-vfx-composer",
    title: { en: "Storm Forge Sparks", vi: "Tia Lửa Lò Rèn Bão" },
    summary: {
      en: "High-contrast anvil glow balanced with cool ambient bounce.",
      vi: "Tương phản mạnh giữa tia lửa đe sắt và ánh nền lạnh.",
    },
    subject: {
      en: "open-air blacksmith anvil bursting with deterministic ember arcs",
      vi: "đe rèn ngoài trời bùng tia lửa theo quỹ đạo deterministic",
    },
    composition: {
      en: "dramatic key-to-fill contrast, glowing sparks, crisp dark ink shadow",
      vi: "tương phản sáng-tối sắc sảo, tia sáng rực, bóng viền đậm",
    },
  },
  {
    id: "conservatory-sunbeam",
    category: "lighting",
    skillSlug: "nbl-pixel-dither",
    title: { en: "Conservatory Sunbeam", vi: "Tia Nắng Nhà Kính" },
    summary: {
      en: "Diagonal shafts of light filtered across terracotta planters.",
      vi: "Luồng nắng chéo xuyên mái kính chiếu lên chậu cây đất nung.",
    },
    subject: {
      en: "glasshouse botanical corner bathed in stepped diagonal sunbeams",
      vi: "góc nhà kính thực vật ngập tràn tia nắng phân bậc chéo",
    },
    composition: {
      en: "ordered gradient fade, floating dust motes, cozy floor shadows",
      vi: "chuyển sắc theo lưới đều, hạt bụi lơ lửng, bóng đổ ấm áp",
    },
  },
  {
    id: "quest-hud-window",
    category: "ui",
    skillSlug: "nbl-surface-5eras",
    title: { en: "Quest HUD Window", vi: "Cửa Sổ Nhiệm Vụ HUD" },
    summary: {
      en: "Token-driven multi-era dialog frame with segmented meters.",
      vi: "Khung hộp thoại đa kỷ nguyên dùng token với thanh chia vạch.",
    },
    subject: {
      en: "compact retro RPG quest tracker panel with pixel corner frame",
      vi: "bảng theo dõi nhiệm vụ RPG gọn gàng có khung góc pixel",
    },
    composition: {
      en: "0px border-radius, crisp 2px hard shadow, theme-ready tokens",
      vi: "bo góc 0px, bóng cứng 2px sắc nét, đồng bộ token theme",
    },
  },
  {
    id: "agent-terminal-card",
    category: "ui",
    skillSlug: "nbl-agent-ui-pixel",
    title: { en: "Agent Terminal Card", vi: "Thẻ Terminal AI Agent" },
    summary: {
      en: "Responsive tool-call approval panel designed for 360px–1440px.",
      vi: "Thẻ phê duyệt tool-call responsive từ 360px đến 1440px.",
    },
    subject: {
      en: "structured AI agent command preview card with diff badge",
      vi: "thẻ xem trước lệnh AI agent kèm nhãn trạng thái diff",
    },
    composition: {
      en: "clear risk hierarchy, diacritic-safe mono font, zero overflow",
      vi: "phân cấp rủi ro rõ ràng, font mono an toàn dấu Việt, không tràn",
    },
  },
];

const BIT_DEPTH_OPTIONS: readonly { id: PixelPromptBitDepth; label: string }[] = [
  { id: "8-bit", label: "8-bit" },
  { id: "16-bit", label: "16-bit" },
  { id: "32-bit", label: "32-bit" },
  { id: "64-bit", label: "64-bit" },
];

const LIGHTING_OPTIONS: readonly {
  id: PixelPromptLighting;
  label: { en: string; vi: string };
}[] = [
  { id: "dawn", label: { en: "Dawn", vi: "Bình minh" } },
  { id: "noon", label: { en: "Noon", vi: "Giữa trưa" } },
  { id: "golden-hour", label: { en: "Golden Hour", vi: "Giờ vàng" } },
  { id: "midnight", label: { en: "Midnight", vi: "Nửa đêm" } },
];

const DITHER_OPTIONS: readonly {
  id: PixelPromptDithering;
  label: { en: string; vi: string };
}[] = [
  { id: "bayer-4x4", label: { en: "Bayer 4×4", vi: "Bayer 4×4" } },
  { id: "clean-cel", label: { en: "Clean Cel", vi: "Cel phẳng" } },
  { id: "ordered-stipple", label: { en: "Ordered Stipple", vi: "Chấm hạt đều" } },
];

const PALETTE_OPTIONS: readonly {
  id: PixelPromptPalette;
  label: { en: string; vi: string };
}[] = [
  { id: "sakura", label: { en: "Sakura", vi: "Sakura" } },
  { id: "gameboy", label: { en: "GameBoy", vi: "GameBoy" } },
  { id: "neon-tokyo", label: { en: "Neon Tokyo", vi: "Neon Tokyo" } },
  { id: "alpine", label: { en: "Alpine", vi: "Núi tuyết" } },
];

const CATEGORIES: readonly PixelPromptCategory[] = [
  "landscape",
  "sprite",
  "lighting",
  "ui",
];

/* -------------------------------------------------------------------------- */
/* Pure Prompt Composer                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Composes a structured pixel art or UI prompt string from a template and modifiers.
 */
export function composePixelPrompt(
  template: PixelPromptTemplate,
  modifiers: PixelPromptModifiers,
  locale: PixelPromptLocale = "en",
): string {
  const lightingMap: Record<PixelPromptLighting, { en: string; vi: string }> = {
    dawn: { en: "soft dawn mist lighting", vi: "ánh sáng bình minh sương dịu" },
    noon: { en: "crisp high-noon daylight", vi: "nắng trưa sắc nét" },
    "golden-hour": { en: "warm golden-hour rim light", vi: "ánh nắng giờ vàng ấm áp" },
    midnight: { en: "cool midnight lantern glow", vi: "ánh đèn nửa đêm lạnh sâu" },
  };
  const ditherMap: Record<PixelPromptDithering, { en: string; vi: string }> = {
    "bayer-4x4": {
      en: "Bayer 4×4 ordered dithering",
      vi: "kỹ thuật dither Bayer 4×4",
    },
    "clean-cel": { en: "clean cel-shaded clusters", vi: "mảng màu cel phẳng sạch" },
    "ordered-stipple": {
      en: "ordered stipple gradients",
      vi: "chuyển sắc chấm hạt theo lưới",
    },
  };
  const paletteMap: Record<PixelPromptPalette, { en: string; vi: string }> = {
    sakura: { en: "Sakura dusk palette", vi: "bảng màu hoàng hôn Sakura" },
    gameboy: { en: "GameBoy 4-tone olive palette", vi: "bảng màu xanh rêu GameBoy" },
    "neon-tokyo": { en: "Neon Tokyo cyberpunk palette", vi: "bảng màu Neon Tokyo" },
    alpine: { en: "Alpine dawn crisp palette", vi: "bảng màu bình minh núi tuyết" },
  };

  if (locale === "vi") {
    return `[${modifiers.bitDepth.toUpperCase()} · ${template.skillSlug}] ${template.subject.vi}; ánh sáng: ${lightingMap[modifiers.lighting].vi}; kỹ thuật: ${ditherMap[modifiers.dithering].vi}; bảng màu: ${paletteMap[modifiers.palette].vi}; bố cục: ${template.composition.vi}; giữ nét pixel crisp-edges, không làm mờ anti-aliasing.`;
  }

  return `[${modifiers.bitDepth.toUpperCase()} · ${template.skillSlug}] ${template.subject.en}; lighting: ${lightingMap[modifiers.lighting].en}; shading: ${ditherMap[modifiers.dithering].en}; palette: ${paletteMap[modifiers.palette].en}; composition: ${template.composition.en}; crisp nearest-neighbor pixels, zero anti-aliasing blur.`;
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // ignore clipboard errors
  }
  return false;
}

/* -------------------------------------------------------------------------- */
/* Bilingual Copy (EN / VI)                                                   */
/* -------------------------------------------------------------------------- */

const COPY = {
  en: {
    title: "Pixel Prompt Library",
    subtitle: "Adapt structured pixel art & UI prompts tagged with Nibble UI skills.",
    all: "All",
    searchPlaceholder: "Search templates or skill slug...",
    empty: "No templates match your search.",
    bitDepth: "Bit Depth",
    lighting: "Lighting",
    dithering: "Dithering",
    palette: "Mood Palette",
    composedPrompt: "Composed Prompt",
    resetEdit: "Sync from controls",
    copyPrompt: "Copy Prompt",
    copied: "Prompt copied!",
    categories: {
      landscape: "Landscape",
      sprite: "Sprite",
      lighting: "Lighting",
      ui: "UI",
    },
  },
  vi: {
    title: "Thư Viện Prompt Pixel",
    subtitle: "Tùy biến prompt vẽ pixel & UI gắn thẻ kỹ năng mở Nibble UI.",
    all: "Tất cả",
    searchPlaceholder: "Tìm mẫu prompt hoặc mã skill...",
    empty: "Không tìm thấy mẫu phù hợp.",
    bitDepth: "Độ sâu bit",
    lighting: "Ánh sáng",
    dithering: "Dither",
    palette: "Bảng màu tâm trạng",
    composedPrompt: "Prompt hoàn chỉnh",
    resetEdit: "Đồng bộ lại",
    copyPrompt: "Sao chép Prompt",
    copied: "Đã sao chép Prompt!",
    categories: {
      landscape: "Phong cảnh",
      sprite: "Sprite",
      lighting: "Ánh sáng",
      ui: "Giao diện",
    },
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Main Component                                                             */
/* -------------------------------------------------------------------------- */

export function PixelPromptLibrary({
  defaultCategory = "all",
  defaultModifiers,
  onSelectPrompt,
  locale = "en",
  className,
}: PixelPromptLibraryProps) {
  const t = COPY[locale];
  const { playSound } = usePixelSound();

  const [category, setCategory] = React.useState<"all" | PixelPromptCategory>(
    defaultCategory,
  );
  const [search, setSearch] = React.useState("");
  const [selectedId, setSelectedId] = React.useState<string>(
    PIXEL_PROMPT_TEMPLATES[0].id,
  );
  const [modifiers, setModifiers] = React.useState<PixelPromptModifiers>({
    bitDepth: defaultModifiers?.bitDepth ?? "16-bit",
    lighting: defaultModifiers?.lighting ?? "golden-hour",
    dithering: defaultModifiers?.dithering ?? "bayer-4x4",
    palette: defaultModifiers?.palette ?? "sakura",
  });
  const [manualOverride, setManualOverride] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!status) return;
    const id = window.setTimeout(() => setStatus(null), 2200);
    return () => window.clearTimeout(id);
  }, [status]);

  const activeTemplate = React.useMemo(
    () =>
      PIXEL_PROMPT_TEMPLATES.find((tpl) => tpl.id === selectedId) ??
      PIXEL_PROMPT_TEMPLATES[0],
    [selectedId],
  );

  const generatedPrompt = React.useMemo(
    () => composePixelPrompt(activeTemplate, modifiers, locale),
    [activeTemplate, modifiers, locale],
  );

  const promptText = manualOverride ?? generatedPrompt;

  const filteredTemplates = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return PIXEL_PROMPT_TEMPLATES.filter((tpl) => {
      if (category !== "all" && tpl.category !== category) return false;
      if (!q) return true;
      return (
        tpl.title.en.toLowerCase().includes(q) ||
        tpl.title.vi.toLowerCase().includes(q) ||
        tpl.summary.en.toLowerCase().includes(q) ||
        tpl.summary.vi.toLowerCase().includes(q) ||
        tpl.skillSlug.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  const updateModifier = <K extends keyof PixelPromptModifiers>(
    key: K,
    value: PixelPromptModifiers[K],
  ) => {
    setModifiers((prev) => ({ ...prev, [key]: value }));
    setManualOverride(null);
    playSound("blip");
  };

  const handleSelectTemplate = (tpl: PixelPromptTemplate) => {
    setSelectedId(tpl.id);
    setManualOverride(null);
    playSound("toggle");
  };

  const handleCopyPrompt = async () => {
    await copyTextSafe(promptText);
    onSelectPrompt?.(promptText, activeTemplate);
    setStatus(t.copied);
    playSound("confirm");
  };

  return (
    <section
      data-slot="pixel-prompt-library"
      className={cn(
        "nb-frame w-full min-w-0 max-w-full overflow-hidden bg-[var(--nb-surface)] p-3 text-[var(--nb-fg)] sm:p-4",
        className,
      )}
    >
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2 border-b-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] pb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="nb-font-display text-base font-bold leading-snug tracking-wide sm:text-lg">
              {t.title}
            </h3>
            <span className="nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--nb-muted)]">
              {PIXEL_PROMPT_TEMPLATES.length} templates
            </span>
          </div>
          <p className="nb-font-mono mt-0.5 text-[11px] leading-snug text-[var(--nb-muted)]">
            {t.subtitle}
          </p>
        </div>

        {status && (
          <span
            role="status"
            className="nb-font-mono shrink-0 border border-[var(--nb-success)] bg-[var(--nb-surface-alt)] px-2 py-0.5 text-[10px] font-bold text-[var(--nb-success)]"
          >
            {status}
          </span>
        )}
      </div>

      {/* Category Filter + Search */}
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Prompt categories">
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              playSound("blip");
            }}
            aria-pressed={category === "all"}
            className={cn(
              "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-2 py-1 text-[10px] font-bold",
              category === "all"
                ? "bg-[var(--nb-fg)] text-[var(--nb-surface)]"
                : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
            )}
          >
            {t.all}
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                playSound("blip");
              }}
              aria-pressed={category === cat}
              className={cn(
                "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-2 py-1 text-[10px] font-bold",
                category === cat
                  ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                  : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
              )}
            >
              {t.categories[cat]}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchPlaceholder}
          className="nb-inset nb-font-mono w-full min-w-0 bg-[var(--nb-bg)] px-2.5 py-1 text-base sm:text-[11px] text-[var(--nb-fg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)] sm:max-w-[230px]"
        />
      </div>

      {/* Template Grid */}
      <div className="mb-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
        {filteredTemplates.length === 0 ? (
          <div className="nb-font-mono col-span-full border border-dashed border-[var(--nb-border)]/60 bg-[var(--nb-bg)] px-3 py-4 text-center text-[11px] text-[var(--nb-muted)]">
            {t.empty}
          </div>
        ) : (
          filteredTemplates.map((tpl) => {
            const active = tpl.id === activeTemplate.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleSelectTemplate(tpl)}
                aria-pressed={active}
                className={cn(
                  "nb-interactive flex min-w-0 flex-col justify-between gap-1.5 border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] p-2 text-left",
                  active
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                )}
              >
                <div className="min-w-0">
                  <div className="nb-font-mono text-xs font-bold leading-snug">
                    {tpl.title[locale]}
                  </div>
                  <div
                    className={cn(
                      "nb-font-mono mt-0.5 line-clamp-2 text-[10px] leading-snug",
                      active ? "opacity-90" : "text-[var(--nb-muted)]",
                    )}
                  >
                    {tpl.summary[locale]}
                  </div>
                </div>
                <span
                  className={cn(
                    "nb-font-mono w-fit border border-[var(--nb-border)] px-1 py-0.5 text-[9px] font-bold",
                    active
                      ? "bg-[var(--nb-surface)] text-[var(--nb-fg)]"
                      : "bg-[var(--nb-bg)] text-[var(--nb-muted)]",
                  )}
                >
                  {tpl.skillSlug}
                </span>
              </button>
            );
          })
        )}
      </div>

      {/* Modifier Controls */}
      <div className="nb-surface mb-3 grid grid-cols-1 gap-2.5 bg-[var(--nb-surface-alt)] p-2.5 sm:grid-cols-2">
        <div>
          <span className="nb-font-mono mb-1 block text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
            {t.bitDepth}
          </span>
          <div className="flex flex-wrap gap-1" role="group" aria-label={t.bitDepth}>
            {BIT_DEPTH_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateModifier("bitDepth", opt.id)}
                aria-pressed={modifiers.bitDepth === opt.id}
                className={cn(
                  "nb-interactive nb-font-mono border border-[var(--nb-border)] px-2 py-0.5 text-[10px] font-bold",
                  modifiers.bitDepth === opt.id
                    ? "bg-[var(--nb-fg)] text-[var(--nb-surface)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="nb-font-mono mb-1 block text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
            {t.lighting}
          </span>
          <div className="flex flex-wrap gap-1" role="group" aria-label={t.lighting}>
            {LIGHTING_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateModifier("lighting", opt.id)}
                aria-pressed={modifiers.lighting === opt.id}
                className={cn(
                  "nb-interactive nb-font-mono border border-[var(--nb-border)] px-2 py-0.5 text-[10px] font-bold",
                  modifiers.lighting === opt.id
                    ? "bg-[var(--nb-fg)] text-[var(--nb-surface)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                )}
              >
                {opt.label[locale]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="nb-font-mono mb-1 block text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
            {t.dithering}
          </span>
          <div className="flex flex-wrap gap-1" role="group" aria-label={t.dithering}>
            {DITHER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateModifier("dithering", opt.id)}
                aria-pressed={modifiers.dithering === opt.id}
                className={cn(
                  "nb-interactive nb-font-mono border border-[var(--nb-border)] px-2 py-0.5 text-[10px] font-bold",
                  modifiers.dithering === opt.id
                    ? "bg-[var(--nb-fg)] text-[var(--nb-surface)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                )}
              >
                {opt.label[locale]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="nb-font-mono mb-1 block text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
            {t.palette}
          </span>
          <div className="flex flex-wrap gap-1" role="group" aria-label={t.palette}>
            {PALETTE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateModifier("palette", opt.id)}
                aria-pressed={modifiers.palette === opt.id}
                className={cn(
                  "nb-interactive nb-font-mono border border-[var(--nb-border)] px-2 py-0.5 text-[10px] font-bold",
                  modifiers.palette === opt.id
                    ? "bg-[var(--nb-fg)] text-[var(--nb-surface)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                )}
              >
                {opt.label[locale]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Composed Prompt Preview */}
      <div className="nb-surface bg-[var(--nb-bg)] p-2.5">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <span className="nb-font-mono text-[10px] font-bold uppercase tracking-wider">
            {t.composedPrompt}
          </span>
          {manualOverride !== null && (
            <button
              type="button"
              onClick={() => {
                setManualOverride(null);
                playSound("blip");
              }}
              className="nb-interactive nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5 text-[10px] font-bold"
            >
              {t.resetEdit}
            </button>
          )}
        </div>
        <textarea
          rows={3}
          aria-label={t.composedPrompt}
          data-slot="prompt-library-textarea"
          value={promptText}
          onChange={(e) => setManualOverride(e.target.value)}
          className="nb-inset nb-font-mono w-full resize-y bg-[var(--nb-surface)] p-2 text-xs leading-relaxed text-[var(--nb-fg)] outline-none"
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span className="nb-font-mono text-[10px] text-[var(--nb-muted)]">
            {activeTemplate.skillSlug} · {promptText.length} chars
          </span>
          <button
            type="button"
            onClick={handleCopyPrompt}
            className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-accent)] px-3 py-1.5 text-xs font-bold uppercase text-[var(--nb-accent-fg)]"
          >
            {t.copyPrompt}
          </button>
        </div>
      </div>
    </section>
  );
}
