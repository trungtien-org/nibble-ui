import type { NibbleTheme } from "nibble-ui";

export type Locale = "en" | "vi";
export type LocalizedText = Record<Locale, string>;

export interface ThemeEraInfo {
  id: NibbleTheme;
  shortLabel: string;
  eraTag: string;
  name: LocalizedText;
  description: LocalizedText;
  traits: LocalizedText;
  swatches: {
    light: [string, string, string, string];
    dark: [string, string, string, string];
  };
}

export const THEME_ERAS: readonly ThemeEraInfo[] = [
  {
    id: "8bit",
    shortLabel: "8-BIT",
    eraTag: "NES / ARCADE",
    name: {
      en: "8-Bit Arcade",
      vi: "8-Bit Arcade",
    },
    description: {
      en: "Stepped pixel corners, bold ink outlines, arcade red-orange accents, and hard 45° shadows.",
      vi: "Góc khuyết bậc thang pixel, viền mực sắc nét, nhấn đỏ-cam arcade và bóng cứng 45°.",
    },
    traits: {
      en: "Stepped corners · Hard 45° shadow",
      vi: "Góc bậc thang · Bóng cứng 45°",
    },
    swatches: {
      light: ["#f7f3e3", "#fffdf5", "#17141f", "#d93025"],
      dark: ["#141021", "#211a34", "#faf4e4", "#ff6b35"],
    },
  },
  {
    id: "gameboy",
    shortLabel: "DMG-01",
    eraTag: "HANDHELD LCD",
    name: {
      en: "Game Boy DMG",
      vi: "Game Boy DMG",
    },
    description: {
      en: "Iconic 4-shade olive LCD palette with a subtle dot-matrix screen grid and inverted dark backlight.",
      vi: "Bảng 4 sắc xanh olive kinh điển với lưới dot-matrix tinh tế và chế độ đèn nền đảo tương phản.",
    },
    traits: {
      en: "4-shade olive · Dot-matrix grid",
      vi: "4 sắc xanh olive · Lưới dot-matrix",
    },
    swatches: {
      light: ["#9bbc0f", "#a7c81e", "#306230", "#0f380f"],
      dark: ["#0f380f", "#174517", "#8bac0f", "#9bbc0f"],
    },
  },
  {
    id: "rpg",
    shortLabel: "RPG",
    eraTag: "16-BIT JRPG",
    name: {
      en: "16-Bit RPG",
      vi: "16-Bit RPG",
    },
    description: {
      en: "Double ornamental royal-navy & gold dialogue frames with crisp 2px drop shadows on titles.",
      vi: "Khung viền kép hoàng gia & vàng kim kiểu JRPG kèm bóng chữ cứng 2px cho tiêu đề.",
    },
    traits: {
      en: "Double gold frame · Text shadow",
      vi: "Viền kép vàng kim · Bóng chữ cứng",
    },
    swatches: {
      light: ["#eef1f7", "#fffaf0", "#e5b93c", "#1e317a"],
      dark: ["#080d26", "#14215c", "#aebce6", "#f5d76e"],
    },
  },
  {
    id: "win98",
    shortLabel: "WIN98",
    eraTag: "RETRO OS 95/98",
    name: {
      en: "Win98 OS",
      vi: "Win98 OS",
    },
    description: {
      en: "Classic desktop gray, 3D outset/inset bevels, navy-to-blue titlebars, and sunken press clicks.",
      vi: "Nền xám cổ điển, viền bevel 3D sáng-tối, thanh tiêu đề xanh gradient và nút lún cơ học.",
    },
    traits: {
      en: "3D bevel · Gradient titlebar",
      vi: "Bevel 3D · Titlebar gradient",
    },
    swatches: {
      light: ["#c0c0c0", "#d4d0c8", "#808080", "#000080"],
      dark: ["#2b2d31", "#36393f", "#5c616a", "#1060b0"],
    },
  },
  {
    id: "neo",
    shortLabel: "NEO",
    eraTag: "NEO-PIXEL",
    name: {
      en: "Neo Pixel",
      vi: "Neo Pixel",
    },
    description: {
      en: "Sharp 0px geometry, clean 2px borders, compact hard shadows, and high legibility for modern apps.",
      vi: "Bo góc 0px sắc sảo, viền 2px gọn sạch, bóng cứng tinh gọn, tối ưu độ đọc cho ứng dụng hiện đại.",
    },
    traits: {
      en: "Sharp 2px border · High readability",
      vi: "Viền 2px sắc gọn · Độ đọc cao",
    },
    swatches: {
      light: ["#f8fafc", "#ffffff", "#0f172a", "#4f46e5"],
      dark: ["#0b0f19", "#131a2a", "#cbd5e1", "#818cf8"],
    },
  },
];

export const THEME_MAP: Record<NibbleTheme, ThemeEraInfo> = THEME_ERAS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<NibbleTheme, ThemeEraInfo>,
);

export interface AccentPreset {
  name: string;
  hex: string;
  fg: string;
}

export const ACCENT_PRESETS: readonly AccentPreset[] = [
  { name: "Arcade Red", hex: "#d93025", fg: "#fffdf5" },
  { name: "Blaze Orange", hex: "#ff6b35", fg: "#141021" },
  { name: "Royal Gold", hex: "#e5b93c", fg: "#141a38" },
  { name: "DMG Olive", hex: "#306230", fg: "#d9ee88" },
  { name: "Emerald", hex: "#059669", fg: "#ffffff" },
  { name: "CRT Cyan", hex: "#0891b2", fg: "#ffffff" },
  { name: "Neo Indigo", hex: "#4f46e5", fg: "#ffffff" },
  { name: "Berry Magenta", hex: "#c026d3", fg: "#ffffff" },
];

export interface CuratedSkyPalette {
  id: "dawn" | "morning-haze";
  name: LocalizedText;
  description: LocalizedText;
  swatches: [string, string, string, string];
  accentHex: string;
}

export const CURATED_SKY_PALETTES: readonly CuratedSkyPalette[] = [
  {
    id: "dawn",
    name: { en: "Dawn", vi: "Bình Minh (Dawn)" },
    description: {
      en: "Warm peach-to-rose sky gradient for soft morning scenes and gentle highlights.",
      vi: "Dải màu trời đào hồng ấm áp cho cảnh bình minh dịu nhẹ.",
    },
    swatches: ["#FEE2CE", "#FDD2C7", "#FCA3A4", "#E78DA5"],
    accentHex: "#E78DA5",
  },
  {
    id: "morning-haze",
    name: { en: "Morning Haze", vi: "Sương Mai (Morning Haze)" },
    description: {
      en: "Airy sky-blue to pastel-lavender haze suited for crisp calm interfaces.",
      vi: "Dải xanh trời pha oải hương dịu mắt cho giao diện thoáng và tinh tế.",
    },
    swatches: ["#B7E3FB", "#ABE0FD", "#B7CAFA", "#E4C3EA"],
    accentHex: "#B7CAFA",
  },
];

export interface TokenDoc {
  token: string;
  purpose: LocalizedText;
  example: string;
}

export const CORE_CSS_TOKENS: readonly TokenDoc[] = [
  {
    token: "--nb-unit",
    purpose: {
      en: "Base pixel grid unit (2px / 3px / 4px) driving stepped corners & shadow scale.",
      vi: "Đơn vị lưới pixel cơ bản (2px / 3px / 4px) điều khiển góc khuyết & tỷ lệ bóng.",
    },
    example: "3px",
  },
  {
    token: "--nb-bg",
    purpose: {
      en: "Global or scoped page background surface color.",
      vi: "Màu nền trang toàn cục hoặc trong vùng provider.",
    },
    example: "#f7f3e3",
  },
  {
    token: "--nb-surface",
    purpose: {
      en: "Primary elevated surface for cards, windows, dialogs, and controls.",
      vi: "Màu bề mặt chính cho card, cửa sổ, dialog và control.",
    },
    example: "#fffdf5",
  },
  {
    token: "--nb-surface-alt",
    purpose: {
      en: "Secondary recessed surface for headers, tab lists, status bars, and footers.",
      vi: "Màu bề mặt phụ cho header, danh sách tab, status bar và footer.",
    },
    example: "#eae2c8",
  },
  {
    token: "--nb-fg",
    purpose: {
      en: "Primary foreground text color (high contrast >= 4.5:1).",
      vi: "Màu chữ chính (độ tương phản >= 4.5:1).",
    },
    example: "#17141f",
  },
  {
    token: "--nb-muted",
    purpose: {
      en: "Secondary subdued text color for captions and helper text.",
      vi: "Màu chữ phụ cho mô tả, chú thích và nhãn phụ.",
    },
    example: "#574f63",
  },
  {
    token: "--nb-border",
    purpose: {
      en: "Primary pixel border and stepped outline ink color.",
      vi: "Màu viền pixel chính và khung bậc thang.",
    },
    example: "#17141f",
  },
  {
    token: "--nb-accent",
    purpose: {
      en: "Primary interactive accent color (buttons, active tabs, titlebars).",
      vi: "Màu nhấn tương tác chính (nút bấm, tab active, thanh tiêu đề).",
    },
    example: "#d93025",
  },
  {
    token: "--nb-accent-fg",
    purpose: {
      en: "Foreground text color placed on top of --nb-accent backgrounds.",
      vi: "Màu chữ đặt trên nền --nb-accent.",
    },
    example: "#fffdf5",
  },
  {
    token: "--nb-bevel-light",
    purpose: {
      en: "Top-left inner highlight bevel edge color.",
      vi: "Màu cạnh viền sáng bevel 3D (trên/trái).",
    },
    example: "#ffffff",
  },
  {
    token: "--nb-bevel-dark",
    purpose: {
      en: "Bottom-right inner shadow bevel edge color.",
      vi: "Màu cạnh viền tối bevel 3D (dưới/phải).",
    },
    example: "#9c8f73",
  },
  {
    token: "--nb-shadow-color",
    purpose: {
      en: "Hard 45° offset shadow ink color.",
      vi: "Màu bóng cứng đổ lệch 45°.",
    },
    example: "#17141f",
  },
  {
    token: "--nb-danger",
    purpose: {
      en: "Semantic destructive / low-HP alert color.",
      vi: "Màu ngữ nghĩa lỗi, nguy hiểm và cảnh báo HP thấp.",
    },
    example: "#b71c1c",
  },
  {
    token: "--nb-success",
    purpose: {
      en: "Semantic success / healthy HP color.",
      vi: "Màu ngữ nghĩa thành công và trạng thái HP tốt.",
    },
    example: "#1b7f46",
  },
  {
    token: "--nb-warning",
    purpose: {
      en: "Semantic warning / XP meter color.",
      vi: "Màu ngữ nghĩa cảnh báo và thanh XP.",
    },
    example: "#b45309",
  },
  {
    token: "--nb-info",
    purpose: {
      en: "Semantic informational / MP meter color.",
      vi: "Màu ngữ nghĩa thông tin và thanh MP.",
    },
    example: "#1565c0",
  },
];

export function pickText(text: LocalizedText, locale: Locale): string {
  return text[locale];
}

export function getContrastText(hex: string): string {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return "#ffffff";
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#141021" : "#ffffff";
}
