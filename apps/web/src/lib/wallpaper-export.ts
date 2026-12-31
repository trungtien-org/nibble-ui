export type WallpaperPresetId =
  | "phone"
  | "phone-qhd"
  | "laptop"
  | "desktop-4k"
  | "ultrawide"
  | "native-4x";

export type WallpaperFitMode = "cover" | "contain";

export interface WallpaperPreset {
  id: WallpaperPresetId;
  width: number;
  height: number;
  aspectLabel: string;
  nativeScale?: number;
  label: {
    en: string;
    vi: string;
  };
  shortLabel: {
    en: string;
    vi: string;
  };
}

export const WALLPAPER_PRESETS: readonly WallpaperPreset[] = [
  {
    id: "phone",
    width: 1170,
    height: 2532,
    aspectLabel: "9:19.5",
    label: { en: "Phone", vi: "Điện thoại" },
    shortLabel: { en: "Phone", vi: "Điện thoại" },
  },
  {
    id: "phone-qhd",
    width: 1440,
    height: 3200,
    aspectLabel: "9:20",
    label: { en: "Phone QHD+", vi: "Điện thoại QHD+" },
    shortLabel: { en: "QHD+", vi: "QHD+" },
  },
  {
    id: "laptop",
    width: 1920,
    height: 1080,
    aspectLabel: "16:9",
    label: { en: "Laptop / FHD", vi: "Laptop / FHD" },
    shortLabel: { en: "Laptop", vi: "Laptop" },
  },
  {
    id: "desktop-4k",
    width: 3840,
    height: 2160,
    aspectLabel: "16:9",
    label: { en: "4K Desktop", vi: "Màn hình lớn 4K" },
    shortLabel: { en: "4K", vi: "4K" },
  },
  {
    id: "ultrawide",
    width: 3440,
    height: 1440,
    aspectLabel: "21:9",
    label: { en: "Ultrawide", vi: "Siêu rộng 21:9" },
    shortLabel: { en: "21:9", vi: "21:9" },
  },
  {
    id: "native-4x",
    width: 0,
    height: 0,
    aspectLabel: "4×",
    nativeScale: 4,
    label: { en: "Native Crisp (4×)", vi: "Ảnh gốc sắc nét (4×)" },
    shortLabel: { en: "4×", vi: "4×" },
  },
];

export interface WallpaperRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

export function resolveWallpaperSize(
  sourceWidth: number,
  sourceHeight: number,
  preset: WallpaperPreset,
): { width: number; height: number } {
  const safeSrcW = Math.max(1, Math.round(sourceWidth));
  const safeSrcH = Math.max(1, Math.round(sourceHeight));
  if (preset.nativeScale && preset.nativeScale > 0) {
    return {
      width: Math.max(1, Math.round(safeSrcW * preset.nativeScale)),
      height: Math.max(1, Math.round(safeSrcH * preset.nativeScale)),
    };
  }
  return {
    width: Math.max(1, Math.round(preset.width)),
    height: Math.max(1, Math.round(preset.height)),
  };
}

/**
 * Pure geometry helper computing source crop and destination rect for crisp
 * pixel-art wallpaper export in either `cover` (fill & center-crop) or
 * `contain` (uncropped centered frame with extended edge backdrop).
 */
export function computeWallpaperRect(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
  fitMode: WallpaperFitMode,
): WallpaperRect {
  const srcW = Math.max(1, sourceWidth);
  const srcH = Math.max(1, sourceHeight);
  const dstW = Math.max(1, targetWidth);
  const dstH = Math.max(1, targetHeight);

  const srcAspect = srcW / srcH;
  const dstAspect = dstW / dstH;

  if (fitMode === "cover") {
    if (srcAspect > dstAspect) {
      // Source is wider than target: crop left/right equally.
      const sw = srcH * dstAspect;
      const sx = (srcW - sw) / 2;
      return { sx, sy: 0, sw, sh: srcH, dx: 0, dy: 0, dw: dstW, dh: dstH };
    }
    // Source is taller than target: crop top/bottom equally.
    const sh = srcW / dstAspect;
    const sy = (srcH - sh) / 2;
    return { sx: 0, sy, sw: srcW, sh, dx: 0, dy: 0, dw: dstW, dh: dstH };
  }

  // `contain`: keep full artwork uncropped, centered inside target canvas.
  if (srcAspect > dstAspect) {
    const dw = dstW;
    const dh = Math.round(dstW / srcAspect);
    const dy = Math.round((dstH - dh) / 2);
    return { sx: 0, sy: 0, sw: srcW, sh: srcH, dx: 0, dy, dw, dh };
  }
  const dh = dstH;
  const dw = Math.round(dstH * srcAspect);
  const dx = Math.round((dstW - dw) / 2);
  return { sx: 0, sy: 0, sw: srcW, sh: srcH, dx, dy: 0, dw, dh };
}

export function buildWallpaperFilename(
  itemId: string,
  presetId: WallpaperPresetId,
  fitMode: WallpaperFitMode,
  bitDepth: string,
): string {
  return `${itemId}-${presetId}-${fitMode}-${bitDepth}.png`;
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${clamp(r).toString(16).padStart(2, "0")}${clamp(g)
    .toString(16)
    .padStart(2, "0")}${clamp(b).toString(16).padStart(2, "0")}`;
}

function sampleEdgeGradient(
  sourceCanvas: HTMLCanvasElement,
  orientation: "vertical" | "horizontal",
): { startColor: string; midColor: string; endColor: string } {
  const fallback = {
    startColor: "#101828",
    midColor: "#182436",
    endColor: "#0c121e",
  };
  try {
    const sampleW = 48;
    const sampleH = 48;
    const probe = document.createElement("canvas");
    probe.width = sampleW;
    probe.height = sampleH;
    const pCtx = probe.getContext("2d", { willReadFrequently: true });
    if (!pCtx) return fallback;
    pCtx.drawImage(sourceCanvas, 0, 0, sampleW, sampleH);
    const { data } = pCtx.getImageData(0, 0, sampleW, sampleH);

    const avgRegion = (x0: number, y0: number, x1: number, y1: number): [number, number, number] => {
      let r = 0;
      let g = 0;
      let b = 0;
      let count = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const idx = (y * sampleW + x) * 4;
          if ((data[idx + 3] ?? 255) < 16) continue;
          r += data[idx] ?? 0;
          g += data[idx + 1] ?? 0;
          b += data[idx + 2] ?? 0;
          count++;
        }
      }
      if (count === 0) return [16, 24, 40];
      return [r / count, g / count, b / count];
    };

    const startRgb =
      orientation === "vertical"
        ? avgRegion(0, 0, sampleW, 3)
        : avgRegion(0, 0, 3, sampleH);
    const endRgb =
      orientation === "vertical"
        ? avgRegion(0, sampleH - 3, sampleW, sampleH)
        : avgRegion(sampleW - 3, 0, sampleW, sampleH);
    const midRgb: [number, number, number] = [
      (startRgb[0] + endRgb[0]) * 0.5,
      (startRgb[1] + endRgb[1]) * 0.5,
      (startRgb[2] + endRgb[2]) * 0.5,
    ];

    return {
      startColor: rgbToHex(startRgb[0], startRgb[1], startRgb[2]),
      midColor: rgbToHex(midRgb[0], midRgb[1], midRgb[2]),
      endColor: rgbToHex(endRgb[0], endRgb[1], endRgb[2]),
    };
  } catch {
    return fallback;
  }
}

export function renderWallpaperCanvas(
  sourceCanvas: HTMLCanvasElement,
  preset: WallpaperPreset,
  fitMode: WallpaperFitMode,
): HTMLCanvasElement {
  const { width: targetW, height: targetH } = resolveWallpaperSize(
    sourceCanvas.width,
    sourceCanvas.height,
    preset,
  );
  const out = document.createElement("canvas");
  out.width = targetW;
  out.height = targetH;
  const ctx = out.getContext("2d");
  if (!ctx) return out;

  const rect = computeWallpaperRect(
    sourceCanvas.width,
    sourceCanvas.height,
    targetW,
    targetH,
    fitMode,
  );

  if (fitMode === "contain") {
    const hasVerticalBars = rect.dy > 0;
    const gradient = hasVerticalBars
      ? ctx.createLinearGradient(0, 0, 0, targetH)
      : ctx.createLinearGradient(0, 0, targetW, 0);
    const colors = sampleEdgeGradient(
      sourceCanvas,
      hasVerticalBars ? "vertical" : "horizontal",
    );
    gradient.addColorStop(0, colors.startColor);
    gradient.addColorStop(0.5, colors.midColor);
    gradient.addColorStop(1, colors.endColor);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, targetW, targetH);
  } else {
    ctx.fillStyle = "#0b1018";
    ctx.fillRect(0, 0, targetW, targetH);
  }

  // Always nearest-neighbor so pixel art stays razor-sharp at 4K / phone / ultrawide.
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    sourceCanvas,
    rect.sx,
    rect.sy,
    rect.sw,
    rect.sh,
    rect.dx,
    rect.dy,
    rect.dw,
    rect.dh,
  );

  return out;
}

function triggerAnchorDownload(href: string, filename: string): void {
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export async function downloadWallpaperPng(
  sourceCanvas: HTMLCanvasElement,
  itemId: string,
  bitDepth: string,
  preset: WallpaperPreset,
  fitMode: WallpaperFitMode,
): Promise<{ width: number; height: number; filename: string }> {
  const rendered = renderWallpaperCanvas(sourceCanvas, preset, fitMode);
  const filename = buildWallpaperFilename(itemId, preset.id, fitMode, bitDepth);

  const blob = await new Promise<Blob | null>((resolve) => {
    if (typeof rendered.toBlob === "function") {
      rendered.toBlob((next) => resolve(next), "image/png");
    } else {
      resolve(null);
    }
  });

  if (blob && typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
    const objectUrl = URL.createObjectURL(blob);
    triggerAnchorDownload(objectUrl, filename);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
  } else {
    const dataUrl = rendered.toDataURL("image/png");
    if (!dataUrl || dataUrl === "data:,") {
      throw new Error("Empty wallpaper canvas output");
    }
    triggerAnchorDownload(dataUrl, filename);
  }

  return { width: rendered.width, height: rendered.height, filename };
}
