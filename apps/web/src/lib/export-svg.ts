/**
 * Crisp pixel SVG serialization and PNG raster export utilities.
 */

export function serializeSvgElement(
  svg: SVGSVGElement,
  options?: { color?: string; size?: number },
): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("shape-rendering", "crispEdges");

  const viewBox = clone.getAttribute("viewBox") || "0 0 16 16";
  clone.setAttribute("viewBox", viewBox);

  if (options?.size) {
    clone.setAttribute("width", String(options.size));
    clone.setAttribute("height", String(options.size));
  }

  const resolvedColor =
    options?.color ||
    (typeof window !== "undefined" ? window.getComputedStyle(svg).color : "") ||
    "currentColor";

  // Replace currentColor tokens so standalone SVG files render reliably outside CSS context
  const replaceCurrentColor = (el: Element) => {
    const fill = el.getAttribute("fill");
    if (fill === "currentColor") {
      el.setAttribute("fill", resolvedColor);
    }
    const stroke = el.getAttribute("stroke");
    if (stroke === "currentColor") {
      el.setAttribute("stroke", resolvedColor);
    }
    for (const child of Array.from(el.children)) {
      replaceCurrentColor(child);
    }
  };

  if (clone.getAttribute("color") === "currentColor") {
    clone.setAttribute("color", resolvedColor);
  }
  replaceCurrentColor(clone);

  // Strip React/DOM-specific utility classes to keep exported SVG portable
  clone.removeAttribute("class");
  clone.removeAttribute("aria-hidden");
  clone.removeAttribute("style");

  const serializer = new XMLSerializer();
  return serializer.serializeToString(clone);
}

export async function downloadSvgAsPng(
  svg: SVGSVGElement,
  filename: string,
  options?: { size?: number; color?: string; background?: string },
): Promise<void> {
  const size = options?.size ?? 128;
  const serialized = serializeSvgElement(svg, {
    color: options?.color,
    size,
  });

  const blob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  try {
    const img = new Image();
    img.decoding = "sync";

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to rasterize SVG"));
      img.src = url;
    });

    const viewBoxParts = (svg.getAttribute("viewBox") || `0 0 ${size} ${size}`)
      .split(/[\s,]+/)
      .map(Number);
    const vbW = viewBoxParts[2] > 0 ? viewBoxParts[2] : size;
    const vbH = viewBoxParts[3] > 0 ? viewBoxParts[3] : size;
    const aspect = vbW / vbH;

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");

    ctx.imageSmoothingEnabled = false;
    if (options?.background) {
      ctx.fillStyle = options.background;
      ctx.fillRect(0, 0, size, size);
    }

    let drawW = size;
    let drawH = size;
    if (aspect > 1) {
      drawH = Math.max(1, Math.round(size / aspect));
    } else if (aspect < 1) {
      drawW = Math.max(1, Math.round(size * aspect));
    }
    const offsetX = Math.floor((size - drawW) / 2);
    const offsetY = Math.floor((size - drawH) / 2);

    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );
    if (!pngBlob) throw new Error("Failed to encode PNG");

    const pngUrl = URL.createObjectURL(pngBlob);
    const link = document.createElement("a");
    link.href = pngUrl;
    link.download = filename.endsWith(".png") ? filename : `${filename}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function slugifyFilename(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}
