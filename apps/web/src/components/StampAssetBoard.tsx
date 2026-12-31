import * as React from "react";
import {
  Badge,
  Button,
  CheckIcon,
  CloseIcon,
  CodeIcon,
  Dialog,
  DialogBackdrop,
  DialogDescription,
  DialogPopup,
  DialogPortal,
  DialogTitle,
  DownloadIcon,
  PIXEL_STAMP_CATALOG,
  PIXEL_STAMP_CATEGORIES,
  PixelStampSprite,
  downloadStampTransparentPng,
  type PixelStampCategory,
  type PixelStampId,
} from "nibble-ui";
import { copyToClipboard } from "../lib/copy";
import { Link } from "../lib/router";

const HOUR_PRESETS = [
  { hour: 11, en: "Morning 11h", vi: "Sáng 11h" },
  { hour: 18, en: "Sunset 18h", vi: "Hoàng hôn 18h" },
  { hour: 22, en: "Night 22h", vi: "Đêm 22h" },
] as const;

const PNG_SCALES = [
  { scale: 1, label: "64px" },
  { scale: 4, label: "256px" },
  { scale: 8, label: "512px" },
] as const;

type StampBackdrop = "checker" | "dark" | "light";

function backdropStyle(kind: StampBackdrop): React.CSSProperties {
  if (kind === "dark") return { background: "#0b1020" };
  if (kind === "light") return { background: "#f7f4ee" };
  return {
    background: "repeating-conic-gradient(#d8d4cc 0% 25%, #f6f3ec 0% 50%) 0 0 / 16px 16px",
  };
}

export function StampAssetBoard({
  locale,
  animated,
}: {
  locale: "en" | "vi";
  animated: boolean;
}) {
  const isVi = locale === "vi";
  const [category, setCategory] = React.useState<"all" | PixelStampCategory>("all");
  const [hour, setHour] = React.useState(11);
  const [selectedId, setSelectedId] = React.useState<PixelStampId | null>(null);
  const [flipX, setFlipX] = React.useState(false);
  const [backdrop, setBackdrop] = React.useState<StampBackdrop>("checker");
  const [copied, setCopied] = React.useState(false);

  const visible = React.useMemo(
    () =>
      category === "all"
        ? PIXEL_STAMP_CATALOG
        : PIXEL_STAMP_CATALOG.filter((meta) => meta.category === category),
    [category],
  );
  const selected = PIXEL_STAMP_CATALOG.find((meta) => meta.id === selectedId) ?? null;

  const copyJsx = async () => {
    if (!selected) return;
    const snippet = `<PixelStampSprite id="${selected.id}" size={96} hour={${hour}} animated />`;
    const ok = await copyToClipboard(snippet);
    setCopied(ok);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section className="space-y-3" data-slot="stamp-asset-board" data-stamp-count={PIXEL_STAMP_CATALOG.length}>
      <div className="flex flex-col gap-2 border-b border-[var(--nb-border)]/20 pb-2">
        <div
          role="tablist"
          aria-label={isVi ? "Danh mục mảnh ghép" : "Stamp categories"}
          className="flex min-w-0 items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={category === "all"}
            onClick={() => setCategory("all")}
            className={`inline-flex h-8 shrink-0 cursor-pointer items-center border px-2.5 text-[11px] font-bold whitespace-nowrap ${
              category === "all"
                ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                : "border-[var(--nb-border)]/25 bg-[var(--nb-surface)] text-[var(--nb-fg)]"
            }`}
          >
            {isVi ? `Tất cả (${PIXEL_STAMP_CATALOG.length})` : `All (${PIXEL_STAMP_CATALOG.length})`}
          </button>
          {PIXEL_STAMP_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            const count = PIXEL_STAMP_CATALOG.filter((meta) => meta.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 border px-2.5 text-[11px] font-bold whitespace-nowrap ${
                  active
                    ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "border-[var(--nb-border)]/25 bg-[var(--nb-surface)] text-[var(--nb-fg)]"
                }`}
              >
                <span>{cat.label[locale]}</span>
                <span className="font-mono text-[10px] opacity-80">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label={isVi ? "Giờ ánh sáng" : "Lighting hour"} className="inline-flex h-8 border border-[var(--nb-border)]/35 bg-[var(--nb-surface)] p-0.5">
            {HOUR_PRESETS.map((preset) => {
              const active = hour === preset.hour;
              return (
                <button
                  key={preset.hour}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setHour(preset.hour)}
                  className={`cursor-pointer px-2 text-[10px] font-bold whitespace-nowrap ${
                    active ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]" : "text-[var(--nb-fg)]"
                  }`}
                >
                  {preset[locale]}
                </button>
              );
            })}
          </div>
          <label className="inline-flex min-w-[10rem] flex-1 items-center gap-2 text-[11px] font-bold text-[var(--nb-muted)]">
            <span className="shrink-0">{isVi ? "Giờ" : "Hour"} {hour}h</span>
            <input
              type="range"
              min={0}
              max={24}
              step={1}
              value={hour}
              aria-label={isVi ? "Giờ ánh sáng" : "Lighting hour"}
              onChange={(event) => setHour(Number(event.target.value))}
              className="w-full cursor-pointer accent-[var(--nb-accent)]"
            />
          </label>
          <Link to="/docs/components/pixel-scene-composer" className="no-underline">
            <Button size="sm" variant="outline" className="h-8">
              {isVi ? "Xưởng ghép tranh" : "Scene composer"}
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
        {visible.map((meta) => (
          <button
            key={meta.id}
            type="button"
            data-stamp-card={meta.id}
            onClick={() => {
              setSelectedId(meta.id);
              setFlipX(false);
              setCopied(false);
            }}
            className="flex cursor-pointer flex-col items-center gap-1.5 border border-[var(--nb-border)]/30 bg-[var(--nb-surface)] p-2 text-center hover:border-[var(--nb-border)]"
          >
            <span className="flex h-[104px] w-full items-center justify-center" style={backdropStyle("checker")}>
              <PixelStampSprite id={meta.id} size={96} hour={hour} animated={animated} checkerboard={false} />
            </span>
            <span className="line-clamp-2 min-h-8 text-[11px] font-bold leading-snug text-[var(--nb-fg)]">
              {meta.name[locale]}
            </span>
            {meta.emitsLightAtNight ? (
              <Badge variant="accent" className="text-[9px]">
                GLOW
              </Badge>
            ) : (
              <span className="font-mono text-[9px] uppercase text-[var(--nb-muted)]">{meta.category}</span>
            )}
          </button>
        ))}
      </div>

      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <DialogPortal>
          <DialogBackdrop />
          <DialogPopup className="max-h-[95dvh] w-[min(96vw,42rem)] overflow-y-auto p-0">
            {selected && (
              <div data-slot="stamp-asset-lightbox">
                <div className="flex items-start justify-between gap-3 border-b border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-4 py-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {selected.emitsLightAtNight && <Badge variant="accent">GLOW</Badge>}
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {selected.id}
                      </Badge>
                    </div>
                    <DialogTitle className="nb-font-display text-lg font-bold text-[var(--nb-fg)]">
                      {selected.name[locale]}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-[var(--nb-muted)]">
                      {isVi
                        ? "Mảnh ghép nền trong suốt, dùng lại bằng PixelStampSprite."
                        : "Transparent reusable stamp via PixelStampSprite."}
                    </DialogDescription>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label={isVi ? "Đóng hộp xem lớn" : "Close lightbox"}
                    className="nb-surface inline-flex h-8 w-8 cursor-pointer items-center justify-center"
                  >
                    <CloseIcon size={14} />
                  </button>
                </div>

                <div className="flex flex-col items-center gap-3 p-4">
                  <div
                    className="flex h-72 w-full items-center justify-center border border-[var(--nb-border)]/30"
                    style={backdropStyle(backdrop)}
                  >
                    <PixelStampSprite
                      id={selected.id}
                      size={256}
                      hour={hour}
                      animated={animated}
                      flipX={flipX}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {(["checker", "dark", "light"] as const).map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        aria-pressed={backdrop === kind}
                        onClick={() => setBackdrop(kind)}
                        className={`h-8 cursor-pointer border px-2.5 text-[11px] font-bold ${
                          backdrop === kind
                            ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                            : "border-[var(--nb-border)]/35 bg-[var(--nb-surface)] text-[var(--nb-fg)]"
                        }`}
                      >
                        {kind === "checker"
                          ? isVi
                            ? "Caro"
                            : "Checker"
                          : kind === "dark"
                            ? isVi
                              ? "Tối"
                              : "Dark"
                            : isVi
                              ? "Sáng"
                              : "Light"}
                      </button>
                    ))}
                    <button
                      type="button"
                      aria-pressed={flipX}
                      onClick={() => setFlipX((value) => !value)}
                      className="h-8 cursor-pointer border border-[var(--nb-border)]/35 bg-[var(--nb-surface)] px-2.5 text-[11px] font-bold"
                    >
                      {isVi ? "Lật ngang" : "Flip X"}
                    </button>
                  </div>
                  <label className="flex w-full max-w-sm items-center gap-2 text-[11px] font-bold text-[var(--nb-muted)]">
                    <span className="shrink-0">{hour}h</span>
                    <input
                      type="range"
                      min={0}
                      max={24}
                      step={1}
                      value={hour}
                      aria-label={isVi ? "Giờ ánh sáng trong hộp xem" : "Lightbox lighting hour"}
                      onChange={(event) => setHour(Number(event.target.value))}
                      className="w-full cursor-pointer accent-[var(--nb-accent)]"
                    />
                  </label>
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {PNG_SCALES.map((preset) => (
                      <Button
                        key={preset.scale}
                        size="sm"
                        variant="outline"
                        className="h-8"
                        onClick={() =>
                          downloadStampTransparentPng(selected.id, {
                            scale: preset.scale,
                            hour,
                            resolution: 64,
                            flipX,
                          })
                        }
                      >
                        <DownloadIcon size={12} />
                        {isVi ? `Tải PNG ${preset.label}` : `PNG ${preset.label}`}
                      </Button>
                    ))}
                    <Button size="sm" className="h-8" onClick={() => void copyJsx()}>
                      {copied ? <CheckIcon size={12} /> : <CodeIcon size={12} />}
                      {copied ? (isVi ? "Đã chép JSX" : "Copied JSX") : "Copy JSX"}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </DialogPopup>
        </DialogPortal>
      </Dialog>
    </section>
  );
}
