/**
 * @registry
 * name="pixel-export-panel"
 * type="block"
 * title="Pixel Export Panel"
 * description="Configure PNG, SVG, CSS, or JSON pixel export scale and copy settings with inline clipboard feedback."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type PixelExportFormat = "png" | "svg" | "css" | "json";
export type PixelExportScale = 1 | 2 | 4 | 8;
export type PixelExportLocale = "en" | "vi";

export interface PixelExportConfig {
  filename: string;
  format: PixelExportFormat;
  scale: PixelExportScale;
  baseWidth: number;
  baseHeight: number;
  transparent: boolean;
  crispEdges: boolean;
  bayerDither: boolean;
  includeMetadata: boolean;
}

export interface PixelExportPanelProps {
  /** Base sprite width in logical pixels (default `32`). */
  baseWidth?: number;
  /** Base sprite height in logical pixels (default `32`). */
  baseHeight?: number;
  /** Default filename stem or full filename (default `sprite-hero.png`). */
  defaultFilename?: string;
  /** Default export format (default `png`). */
  defaultFormat?: PixelExportFormat;
  /** Default integer export scale (default `4`). */
  defaultScale?: PixelExportScale;
  /** Callback fired when the user clicks Export. */
  onExport?: (config: PixelExportConfig) => void;
  /** UI language (`en | vi`, default `en`). */
  locale?: PixelExportLocale;
  /** Optional className for the root container. */
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Constants & Pure Helpers                                                   */
/* -------------------------------------------------------------------------- */

const FORMATS: readonly PixelExportFormat[] = ["png", "svg", "css", "json"];
const SCALES: readonly PixelExportScale[] = [1, 2, 4, 8];

function replaceExtension(filename: string, format: PixelExportFormat): string {
  const trimmed = filename.trim() || "sprite-hero";
  const stem = trimmed.replace(/\.(png|svg|css|json)$/i, "") || "sprite-hero";
  return `${stem}.${format}`;
}

/**
 * Generates a live export snippet or manifest preview for the active export config.
 */
export function buildExportManifest(config: PixelExportConfig): string {
  const outW = Math.max(1, Math.round(config.baseWidth * config.scale));
  const outH = Math.max(1, Math.round(config.baseHeight * config.scale));
  const safeName = replaceExtension(config.filename, config.format);
  const classSlug = safeName
    .replace(/\.(png|svg|css|json)$/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-");

  if (config.format === "svg") {
    const attrs = [
      `xmlns="http://www.w3.org/2000/svg"`,
      `viewBox="0 0 ${config.baseWidth} ${config.baseHeight}"`,
      `width="${outW}"`,
      `height="${outH}"`,
      config.crispEdges ? `shape-rendering="crispEdges"` : null,
      config.transparent ? null : `style="background:#17141f"`,
    ]
      .filter(Boolean)
      .join(" ");

    const meta = config.includeMetadata
      ? `\n  <metadata>${safeName} · ${config.scale}x${config.bayerDither ? " · bayer-4x4" : ""}</metadata>`
      : "";
    return `<svg ${attrs}>${meta}\n  <!-- ${config.baseWidth}x${config.baseHeight} -> ${outW}x${outH} px -->\n  <g data-export="${safeName}" />\n</svg>`;
  }

  if (config.format === "css") {
    const lines = [
      `.pixel-${classSlug || "sprite"} {`,
      `  width: ${outW}px;`,
      `  height: ${outH}px;`,
      `  background-image: url("./${safeName.replace(/\.css$/i, ".png")}");`,
      `  background-size: ${outW}px ${outH}px;`,
      `  background-repeat: no-repeat;`,
    ];
    if (config.crispEdges) {
      lines.push(`  image-rendering: pixelated;`);
      lines.push(`  image-rendering: crisp-edges;`);
    }
    if (!config.transparent) {
      lines.push(`  background-color: var(--nb-surface);`);
    }
    if (config.bayerDither) {
      lines.push(`  /* Dither hint: Bayer 4x4 ordered matrix */`);
    }
    if (config.includeMetadata) {
      lines.push(
        `  /* Meta: ${config.baseWidth}x${config.baseHeight} @ ${config.scale}x */`,
      );
    }
    lines.push("}");
    return lines.join("\n");
  }

  if (config.format === "json") {
    const payload: Record<string, unknown> = {
      filename: safeName,
      format: "json",
      scale: config.scale,
      sourceSize: { w: config.baseWidth, h: config.baseHeight },
      outputSize: { w: outW, h: outH },
      transparent: config.transparent,
      crispEdges: config.crispEdges,
      dither: config.bayerDither ? "bayer-4x4" : "none",
    };
    if (config.includeMetadata) {
      payload.meta = {
        app: "nibble-ui",
        version: "0.1.0",
        pixelGrid: `${config.baseWidth}x${config.baseHeight}`,
      };
    }
    return JSON.stringify(payload, null, 2);
  }

  // PNG export CLI/manifest config
  const pngPayload: Record<string, unknown> = {
    output: safeName,
    format: "png",
    scale: `${config.scale}x`,
    dimensions: `${outW}x${outH}`,
    resampling: config.crispEdges ? "nearest-neighbor" : "bilinear",
    alpha: config.transparent,
    dither: config.bayerDither ? "bayer-4x4" : "none",
  };
  if (config.includeMetadata) {
    pngPayload.metadata = {
      generator: "nibble-ui-export",
      source: `${config.baseWidth}x${config.baseHeight}`,
    };
  }
  return JSON.stringify(pngPayload, null, 2);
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
    title: "Pixel Export Panel",
    subtitle: "Configure format, integer scale, and crisp rendering options.",
    format: "Format",
    scale: "Scale",
    filename: "Filename",
    dimensions: "Output Size",
    options: "Options",
    transparent: "Transparent background",
    crispEdges: "Crisp nearest-neighbor",
    bayerDither: "Bayer 4×4 dither hint",
    includeMetadata: "Include metadata",
    preview: "Export Config Preview",
    copy: "Copy Config",
    exportBtn: "Export",
    copied: "Copied!",
    exported: (file: string) => `Exported ${file}!`,
  },
  vi: {
    title: "Bảng Xuất Tệp Pixel",
    subtitle: "Tùy chỉnh định dạng, tỉ lệ phóng đại nguyên và thiết lập hiển thị sắc nét.",
    format: "Định dạng",
    scale: "Tỉ lệ",
    filename: "Tên tệp",
    dimensions: "Kích thước xuất",
    options: "Tùy chọn",
    transparent: "Nền trong suốt",
    crispEdges: "Khử mờ nearest-neighbor",
    bayerDither: "Gợi ý dither Bayer 4×4",
    includeMetadata: "Kèm siêu dữ liệu (metadata)",
    preview: "Xem trước cấu hình xuất",
    copy: "Sao chép cấu hình",
    exportBtn: "Xuất tệp",
    copied: "Đã sao chép!",
    exported: (file: string) => `Đã xuất ${file}!`,
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Main Component                                                             */
/* -------------------------------------------------------------------------- */

export function PixelExportPanel({
  baseWidth = 32,
  baseHeight = 32,
  defaultFilename = "sprite-hero.png",
  defaultFormat = "png",
  defaultScale = 4,
  onExport,
  locale = "en",
  className,
}: PixelExportPanelProps) {
  const t = COPY[locale];
  const { playSound } = usePixelSound();

  const [format, setFormat] = React.useState<PixelExportFormat>(defaultFormat);
  const [scale, setScale] = React.useState<PixelExportScale>(defaultScale);
  const [filename, setFilename] = React.useState<string>(() =>
    replaceExtension(defaultFilename, defaultFormat),
  );
  const [transparent, setTransparent] = React.useState(true);
  const [crispEdges, setCrispEdges] = React.useState(true);
  const [bayerDither, setBayerDither] = React.useState(false);
  const [includeMetadata, setIncludeMetadata] = React.useState(true);
  const [status, setStatus] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!status) return;
    const id = window.setTimeout(() => setStatus(null), 2400);
    return () => window.clearTimeout(id);
  }, [status]);

  const config = React.useMemo<PixelExportConfig>(
    () => ({
      filename: replaceExtension(filename, format),
      format,
      scale,
      baseWidth,
      baseHeight,
      transparent,
      crispEdges,
      bayerDither,
      includeMetadata,
    }),
    [
      filename,
      format,
      scale,
      baseWidth,
      baseHeight,
      transparent,
      crispEdges,
      bayerDither,
      includeMetadata,
    ],
  );

  const manifest = React.useMemo(() => buildExportManifest(config), [config]);
  const outputW = baseWidth * scale;
  const outputH = baseHeight * scale;

  const handleFormatChange = (nextFormat: PixelExportFormat) => {
    setFormat(nextFormat);
    setFilename((prev) => replaceExtension(prev, nextFormat));
    playSound("toggle");
  };

  const handleScaleChange = (nextScale: PixelExportScale) => {
    setScale(nextScale);
    playSound("blip");
  };

  const handleCopy = async () => {
    await copyTextSafe(manifest);
    setStatus(t.copied);
    playSound("confirm");
  };

  const handleExport = () => {
    onExport?.(config);
    setStatus(t.exported(config.filename));
    playSound("success");
  };

  const optionItems: readonly {
    id: string;
    label: string;
    checked: boolean;
    toggle: () => void;
  }[] = [
    {
      id: "transparent",
      label: t.transparent,
      checked: transparent,
      toggle: () => {
        setTransparent((v) => !v);
        playSound("click");
      },
    },
    {
      id: "crispEdges",
      label: t.crispEdges,
      checked: crispEdges,
      toggle: () => {
        setCrispEdges((v) => !v);
        playSound("click");
      },
    },
    {
      id: "bayerDither",
      label: t.bayerDither,
      checked: bayerDither,
      toggle: () => {
        setBayerDither((v) => !v);
        playSound("click");
      },
    },
    {
      id: "includeMetadata",
      label: t.includeMetadata,
      checked: includeMetadata,
      toggle: () => {
        setIncludeMetadata((v) => !v);
        playSound("click");
      },
    },
  ];

  return (
    <section
      data-slot="pixel-export-panel"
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
            <span
              data-slot="export-dimensions-badge"
              className="nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-[var(--nb-fg)]"
            >
              {baseWidth}×{baseHeight} → {outputW}×{outputH} px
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

      {/* Format Tabs */}
      <div className="mb-3">
        <span className="nb-font-mono mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
          {t.format}
        </span>
        <div className="grid grid-cols-4 gap-1.5" role="group" aria-label={t.format}>
          {FORMATS.map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => handleFormatChange(fmt)}
              aria-pressed={format === fmt}
              className={cn(
                "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-2 py-1.5 text-xs font-bold uppercase",
                format === fmt
                  ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                  : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
              )}
            >
              {fmt}
            </button>
          ))}
        </div>
      </div>

      {/* Scale & Filename Grid */}
      <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <div className="nb-font-mono mb-1.5 flex items-center justify-between gap-2 text-[11px]">
            <span className="font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              {t.scale}
            </span>
            <span className="tabular-nums text-[var(--nb-muted)]">
              {outputW}×{outputH} px
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5" role="group" aria-label={t.scale}>
            {SCALES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleScaleChange(s)}
                aria-pressed={scale === s}
                className={cn(
                  "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-2 py-1.5 text-xs font-bold tabular-nums",
                  scale === s
                    ? "bg-[var(--nb-fg)] text-[var(--nb-surface)]"
                    : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                )}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        <label className="nb-font-mono flex min-w-0 flex-col gap-1.5 text-[11px]">
          <span className="font-bold uppercase tracking-wider text-[var(--nb-muted)]">
            {t.filename}
          </span>
          <input
            type="text"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            onBlur={() => setFilename((prev) => replaceExtension(prev, format))}
            className="nb-inset w-full min-w-0 bg-[var(--nb-bg)] px-2.5 py-1.5 text-xs font-bold text-[var(--nb-fg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]"
          />
        </label>
      </div>

      {/* Options Toggles */}
      <div className="mb-3">
        <span className="nb-font-mono mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
          {t.options}
        </span>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {optionItems.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="checkbox"
              aria-checked={opt.checked}
              onClick={opt.toggle}
              className={cn(
                "nb-interactive nb-font-mono flex min-w-0 items-center gap-2 border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-2.5 py-1.5 text-left text-[11px] font-bold leading-snug",
                opt.checked
                  ? "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
                  : "bg-[var(--nb-bg)] text-[var(--nb-muted)]",
              )}
            >
              <span
                className={cn(
                  "flex h-3.5 w-3.5 shrink-0 items-center justify-center border border-[var(--nb-border)] text-[9px] font-bold",
                  opt.checked
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "bg-[var(--nb-surface)] text-transparent",
                )}
                aria-hidden="true"
              >
                ✓
              </span>
              <span className="truncate">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Live Preview Box */}
      <div className="nb-surface mb-3 overflow-hidden bg-[var(--nb-bg)]">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-1.5">
          <span className="nb-font-mono text-[10px] font-bold uppercase tracking-wider">
            {t.preview}
          </span>
          <span className="nb-font-mono text-[10px] font-bold uppercase text-[var(--nb-muted)]">
            {config.filename}
          </span>
        </div>
        <pre
          data-slot="export-manifest-preview"
          className="nb-font-mono max-h-48 overflow-x-auto p-3 text-[11px] leading-relaxed text-[var(--nb-fg)]"
        >
          <code>{manifest}</code>
        </pre>
      </div>

      {/* Primary Action Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleExport}
          className="nb-interactive nb-font-mono flex-1 min-w-[120px] border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-accent)] px-3 py-2 text-xs font-bold uppercase text-[var(--nb-accent-fg)]"
        >
          {t.exportBtn} .{format}
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-2 text-xs font-bold uppercase"
        >
          {t.copy}
        </button>
      </div>
    </section>
  );
}
