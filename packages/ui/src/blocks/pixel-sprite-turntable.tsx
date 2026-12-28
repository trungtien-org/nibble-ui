/**
 * @registry
 * name="pixel-sprite-turntable"
 * type="block"
 * title="Pixel Sprite Turntable"
 * description="8-direction pixel character turntable with live animations, outfit & palette swap, and Aseprite JSON / sprite-sheet export."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { drawDitherBand } from "../lib/pixel-engine";
import { startViewportRafLoop } from "../lib/use-viewport-animation";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type TurntableDirection = "S" | "SW" | "W" | "NW" | "N" | "NE" | "E" | "SE";
export type TurntableAnimation = "idle" | "walk" | "run" | "attack";
export type TurntableClass = "knight" | "mage" | "ranger";
export type TurntablePaletteId =
  | "crimson-guard"
  | "emerald-sage"
  | "cobalt-drift"
  | "gold-paladin";
export type TurntableWeapon = "blade" | "staff" | "blaster";
export type TurntableLocale = "en" | "vi";

export interface TurntablePalette {
  id: TurntablePaletteId;
  label: { en: string; vi: string };
  ink: string;
  armor: string;
  armorLight: string;
  armorDark: string;
  trim: string;
  cape: string;
  capeDark: string;
  skin: string;
  skinShade: string;
  metal: string;
  metalLight: string;
  glow: string;
}

export interface DrawTurntableFrameOptions {
  direction: TurntableDirection;
  animation: TurntableAnimation;
  frame: number;
  characterClass: TurntableClass;
  palette: TurntablePalette | TurntablePaletteId;
  weapon: TurntableWeapon;
  offsetX?: number;
  offsetY?: number;
  scale?: number;
  showShadow?: boolean;
}

export interface AsepriteFrameRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface AsepriteFrameEntry {
  frame: AsepriteFrameRect;
  rotated: boolean;
  trimmed: boolean;
  spriteSourceSize: AsepriteFrameRect;
  sourceSize: { w: number; h: number };
  duration: number;
}

export interface AsepriteFrameTag {
  name: string;
  from: number;
  to: number;
  direction: "forward";
}

export interface TurntableAsepriteJson {
  frames: Record<string, AsepriteFrameEntry>;
  meta: {
    app: string;
    version: string;
    image: string;
    format: "RGBA8888";
    size: { w: number; h: number };
    scale: string;
    frameTags: AsepriteFrameTag[];
    metaInfo: {
      characterClass: TurntableClass;
      palette: TurntablePaletteId;
      weapon: TurntableWeapon;
      animation: TurntableAnimation;
      directions: readonly TurntableDirection[];
      framesPerDirection: number;
      cellSize: number;
    };
  };
}

export interface PixelSpriteTurntableProps {
  /** Initial facing direction (default `"S"`). */
  defaultDirection?: TurntableDirection;
  /** Initial animation clip (default `"idle"`). */
  defaultAnimation?: TurntableAnimation;
  /** Initial character class (default `"knight"`). */
  defaultClass?: TurntableClass;
  /** Initial outfit palette id (default `"crimson-guard"`). */
  defaultPalette?: TurntablePaletteId;
  /** Initial weapon (default `"blade"`). */
  defaultWeapon?: TurntableWeapon;
  /** Initial animation playback FPS (default `6`). */
  defaultFps?: 4 | 6 | 8 | 12;
  /** Whether animation plays automatically on mount (default `true`). */
  defaultPlaying?: boolean;
  /** Whether turntable auto-rotates directions on mount (default `false`). */
  defaultAutoRotate?: boolean;
  /** UI language (`en | vi`, default `"en"`). */
  locale?: TurntableLocale;
  /** Optional className for the root container. */
  className?: string;
  /** Fired whenever the user changes direction, class, palette, weapon, or animation. */
  onConfigChange?: (config: {
    direction: TurntableDirection;
    animation: TurntableAnimation;
    characterClass: TurntableClass;
    palette: TurntablePaletteId;
    weapon: TurntableWeapon;
  }) => void;
}

/* -------------------------------------------------------------------------- */
/* Constants & Curated Outfit Palettes                                        */
/* -------------------------------------------------------------------------- */

const CELL_SIZE = 32;
const FRAMES_PER_ANIM = 4;

export const TURNTABLE_DIRECTIONS: readonly TurntableDirection[] = [
  "S",
  "SW",
  "W",
  "NW",
  "N",
  "NE",
  "E",
  "SE",
] as const;

export const TURNTABLE_DIRECTION_DEGREES: Record<TurntableDirection, number> = {
  S: 0,
  SW: 45,
  W: 90,
  NW: 135,
  N: 180,
  NE: 225,
  E: 270,
  SE: 315,
};

export const TURNTABLE_ANIMATIONS: readonly TurntableAnimation[] = [
  "idle",
  "walk",
  "run",
  "attack",
] as const;

export const TURNTABLE_CLASSES: readonly TurntableClass[] = [
  "knight",
  "mage",
  "ranger",
] as const;

export const TURNTABLE_WEAPONS: readonly TurntableWeapon[] = [
  "blade",
  "staff",
  "blaster",
] as const;

export const TURNTABLE_PALETTES: readonly TurntablePalette[] = [
  {
    id: "crimson-guard",
    label: { en: "Crimson Guard", vi: "Vệ binh Đỏ thẫm" },
    ink: "#1a1118",
    armor: "#a8243a",
    armorLight: "#e04c61",
    armorDark: "#691426",
    trim: "#f0c859",
    cape: "#d9364f",
    capeDark: "#7d192b",
    skin: "#f2c4a2",
    skinShade: "#c99070",
    metal: "#98a4b8",
    metalLight: "#dbe4f2",
    glow: "#ffe46b",
  },
  {
    id: "emerald-sage",
    label: { en: "Emerald Sage", vi: "Hiền giả Ngọc lục" },
    ink: "#101b16",
    armor: "#237a57",
    armorLight: "#49b881",
    armorDark: "#144d38",
    trim: "#e6d28a",
    cape: "#2fa06e",
    capeDark: "#185e41",
    skin: "#e8b996",
    skinShade: "#bf8864",
    metal: "#90a3a8",
    metalLight: "#d2e5e8",
    glow: "#7affd4",
  },
  {
    id: "cobalt-drift",
    label: { en: "Cobalt Drift", vi: "Chiến binh Lam ngọc" },
    ink: "#101424",
    armor: "#2b58a6",
    armorLight: "#5a91e8",
    armorDark: "#19356b",
    trim: "#9ae8ff",
    cape: "#3b76d1",
    capeDark: "#1d3d7a",
    skin: "#f4ccb0",
    skinShade: "#c99679",
    metal: "#8fa2c2",
    metalLight: "#d8e6ff",
    glow: "#5bf2ff",
  },
  {
    id: "gold-paladin",
    label: { en: "Gold Paladin", vi: "Thánh kỵ Hoàng kim" },
    ink: "#21180d",
    armor: "#c98b24",
    armorLight: "#f5c44d",
    armorDark: "#7d5111",
    trim: "#fff3cc",
    cape: "#9e2e3b",
    capeDark: "#5e1824",
    skin: "#e5b089",
    skinShade: "#b87c5a",
    metal: "#b6bec9",
    metalLight: "#f2f5fa",
    glow: "#fff280",
  },
];

function resolvePalette(palette: TurntablePalette | TurntablePaletteId): TurntablePalette {
  if (typeof palette !== "string") return palette;
  return TURNTABLE_PALETTES.find((p) => p.id === palette) ?? TURNTABLE_PALETTES[0];
}

/* -------------------------------------------------------------------------- */
/* Pure 32×32 Pixel Character Frame Renderer (8-Dir × 4 Anim × 3 Class)       */
/* -------------------------------------------------------------------------- */

function getDirectionMetrics(direction: TurntableDirection) {
  switch (direction) {
    case "S":
      return { facingX: 0, view: "front" as const, isBack: false, isSide: false };
    case "N":
      return { facingX: 0, view: "back" as const, isBack: true, isSide: false };
    case "E":
      return { facingX: 1, view: "side" as const, isBack: false, isSide: true };
    case "W":
      return { facingX: -1, view: "side" as const, isBack: false, isSide: true };
    case "SE":
      return { facingX: 1, view: "front34" as const, isBack: false, isSide: false };
    case "SW":
      return { facingX: -1, view: "front34" as const, isBack: false, isSide: false };
    case "NE":
      return { facingX: 1, view: "back34" as const, isBack: true, isSide: false };
    case "NW":
      return { facingX: -1, view: "back34" as const, isBack: true, isSide: false };
  }
}

/**
 * Pure canvas renderer that paints a crisp 32×32 pixel character sprite
 * from any of 8 directions, 4 animations (×4 frames), 3 classes, 4 palettes, and 3 weapons.
 */
export function drawTurntableCharacterFrame(
  ctx: CanvasRenderingContext2D,
  options: DrawTurntableFrameOptions,
): void {
  const {
    direction,
    animation,
    frame,
    characterClass,
    weapon,
    offsetX = 0,
    offsetY = 0,
    scale = 1,
    showShadow = true,
  } = options;
  const p = resolvePalette(options.palette);
  const f = ((Math.floor(frame) % FRAMES_PER_ANIM) + FRAMES_PER_ANIM) % FRAMES_PER_ANIM;
  const { facingX, view, isBack, isSide } = getDirectionMetrics(direction);
  const s = Math.max(1, Math.round(scale));

  // Helper that draws integer pixel rects relative to the 32×32 cell origin
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(
      Math.round(offsetX + x * s),
      Math.round(offsetY + y * s),
      Math.round(w * s),
      Math.round(h * s),
    );
  };

  // Animation kinematics
  let bobY = 0;
  let leanX = 0;
  let leftLegOff = 0;
  let rightLegOff = 0;
  let capeSway = 0;
  let attackStage = 0;

  if (animation === "idle") {
    bobY = f === 1 || f === 2 ? -1 : 0;
    capeSway = f === 2 ? 1 : f === 3 ? -1 : 0;
  } else if (animation === "walk") {
    bobY = f % 2 === 1 ? -1 : 0;
    leftLegOff = f === 1 ? -1 : f === 3 ? 1 : 0;
    rightLegOff = -leftLegOff;
    capeSway = f === 1 ? -1 : f === 3 ? 1 : 0;
  } else if (animation === "run") {
    bobY = f === 1 || f === 3 ? -2 : 0;
    leanX = facingX;
    leftLegOff = f === 0 || f === 1 ? -2 : 2;
    rightLegOff = -leftLegOff;
    capeSway = facingX !== 0 ? -facingX * (f % 2 === 0 ? 2 : 1) : f % 2 === 0 ? 1 : -1;
  } else if (animation === "attack") {
    if (f === 0) {
      attackStage = 1; // wind-up
      bobY = 0;
      leanX = -facingX;
    } else if (f === 1) {
      attackStage = 2; // strike!
      bobY = -1;
      leanX = facingX * 2;
      leftLegOff = -1;
      rightLegOff = 1;
    } else if (f === 2) {
      attackStage = 3; // follow-through
      bobY = 0;
      leanX = facingX;
    } else {
      attackStage = 0; // recover
      bobY = 0;
    }
    capeSway = facingX !== 0 ? -facingX : f === 1 ? 2 : -1;
  }

  const baseX = 16 + leanX;
  const baseY = 6 + bobY;

  // Ground shadow ellipse (shrinks slightly when running mid-air)
  if (showShadow) {
    const shW = bobY <= -2 ? 12 : 14;
    rect(16 - shW / 2, 28, shW, 2, "rgba(0, 0, 0, 0.28)");
    rect(16 - (shW - 4) / 2, 27, shW - 4, 1, "rgba(0, 0, 0, 0.16)");
  }

  // Cape behind torso (when facing front/34 front/side)
  const drawCape = () => {
    const cx = baseX - (isSide ? facingX * 4 : facingX * 2) + capeSway;
    if (isBack) {
      // Full heroic back cloak covering shoulders & waist
      rect(cx - 6, baseY + 10, 12, 11, p.ink);
      rect(cx - 5, baseY + 11, 10, 9, p.capeDark);
      rect(cx - 4, baseY + 11, 8, 7, p.cape);
      rect(cx - 4, baseY + 11, 3, 5, p.armorLight);
      rect(cx - 5, baseY + 19, 10, 1, p.trim);
      if (animation === "run") {
        rect(cx - 5, baseY + 20, 4, 2, p.capeDark);
        rect(cx + 1, baseY + 20, 4, 2, p.capeDark);
      }
    } else if (isSide) {
      const dir = facingX || 1;
      const tailX = dir > 0 ? baseX - 7 + capeSway : baseX + 2 + capeSway;
      rect(tailX, baseY + 10, 6, 10, p.ink);
      rect(tailX + 1, baseY + 11, 4, 8, p.capeDark);
      rect(tailX + (dir > 0 ? 2 : 1), baseY + 11, 3, 7, p.cape);
      rect(tailX + 1, baseY + 18, 4, 1, p.trim);
    } else {
      // Peeks symmetrically or offset behind shoulders
      rect(cx - 6, baseY + 11, 12, 9, p.ink);
      rect(cx - 5, baseY + 12, 10, 7, p.capeDark);
      rect(cx - 4, baseY + 12, 8, 6, p.cape);
    }
  };

  if (!isBack) drawCape();

  // Legs / Boots
  const drawLegs = () => {
    const legTop = baseY + 17;
    if (isSide) {
      // Two overlapping stride boots
      const bx = baseX - 3;
      rect(bx + leftLegOff, legTop, 4, 5, p.ink);
      rect(bx + leftLegOff + 1, legTop, 2, 4, p.armorDark);
      rect(bx + leftLegOff + 1, legTop + 3, 3, 1, p.trim);

      rect(bx + rightLegOff + 1, legTop, 4, 5, p.ink);
      rect(bx + rightLegOff + 2, legTop, 2, 4, p.armor);
      rect(bx + rightLegOff + 2, legTop + 3, 3, 1, p.trim);
    } else {
      const lx = baseX - 4;
      const rx = baseX + 1;
      rect(lx, legTop + Math.max(0, leftLegOff), 4, 5 - Math.max(0, leftLegOff), p.ink);
      rect(lx + 1, legTop + Math.max(0, leftLegOff), 2, 4 - Math.max(0, leftLegOff), p.armorDark);
      rect(lx + 1, legTop + 3, 2, 1, p.trim);

      rect(rx, legTop + Math.max(0, rightLegOff), 4, 5 - Math.max(0, rightLegOff), p.ink);
      rect(rx + 1, legTop + Math.max(0, rightLegOff), 2, 4 - Math.max(0, rightLegOff), p.armor);
      rect(rx + 1, legTop + 3, 2, 1, p.trim);
    }
  };

  drawLegs();

  // Torso / Class Armor
  const drawTorso = () => {
    const tx = isSide ? baseX - 4 : baseX - 5;
    const tw = isSide ? 8 : 10;
    rect(tx, baseY + 9, tw, 9, p.ink);
    rect(tx + 1, baseY + 10, tw - 2, 7, p.armorDark);
    rect(tx + 1, baseY + 10, tw - 3, 6, p.armor);

    // Highlight chest / robe trim
    if (characterClass === "knight") {
      // Shoulder pauldrons
      rect(tx - 1, baseY + 9, 3, 4, p.ink);
      rect(tx, baseY + 10, 2, 2, p.metalLight);
      rect(tx + tw - 2, baseY + 9, 3, 4, p.ink);
      rect(tx + tw - 2, baseY + 10, 2, 2, p.metal);
      // Chest cross crest
      if (!isBack) {
        rect(baseX - 1 + facingX, baseY + 11, 2, 4, p.trim);
        rect(baseX - 2 + facingX, baseY + 12, 4, 1, p.trim);
      }
      // Steel belt
      rect(tx + 1, baseY + 15, tw - 2, 1, p.metal);
    } else if (characterClass === "mage") {
      // Flowing robe skirt & glowing rune sash
      rect(tx - 1, baseY + 15, tw + 2, 4, p.ink);
      rect(tx, baseY + 16, tw, 2, p.armor);
      rect(tx + 1, baseY + 17, tw - 2, 1, p.trim);
      if (!isBack) {
        rect(baseX - 1 + facingX, baseY + 11, 2, 6, p.trim);
        rect(baseX - 1 + facingX, baseY + 13, 2, 1, p.glow);
      }
    } else {
      // Ranger jerkin + diagonal leather baldric
      rect(tx + 1, baseY + 10, 2, 2, p.armorLight);
      rect(tx + 1, baseY + 15, tw - 2, 1, p.ink);
      rect(baseX - 1, baseY + 15, 2, 1, p.trim);
      if (!isBack && !isSide) {
        rect(tx + 2, baseY + 10, 1, 2, p.trim);
        rect(tx + 3, baseY + 12, 1, 2, p.trim);
        rect(tx + 4, baseY + 14, 1, 1, p.trim);
      }
    }
  };

  drawTorso();

  if (isBack) drawCape();

  // Head + Class Headgear
  const drawHead = () => {
    const hx = baseX - 5;
    const hy = baseY + 1;
    // Head silhouette
    rect(hx, hy, 10, 9, p.ink);

    if (isBack) {
      // Back of helmet / hood / hat
      rect(hx + 1, hy + 1, 8, 7, characterClass === "knight" ? p.metal : p.armorDark);
      rect(hx + 2, hy + 1, 6, 3, characterClass === "knight" ? p.metalLight : p.armor);
    } else {
      // Face / skin
      rect(hx + 1, hy + 2, 8, 6, p.skin);
      rect(hx + 1, hy + 6, 8, 2, p.skinShade);

      // Eyes oriented toward facing direction
      if (isSide) {
        const eyeX = facingX > 0 ? hx + 6 : hx + 2;
        rect(eyeX, hy + 4, 2, 2, p.ink);
        rect(eyeX, hy + 4, 1, 1, "#ffffff");
      } else {
        const shift = view === "front34" ? facingX : 0;
        rect(hx + 2 + shift, hy + 4, 2, 2, p.ink);
        rect(hx + 6 + shift, hy + 4, 2, 2, p.ink);
        rect(hx + 2 + shift, hy + 4, 1, 1, "#ffffff");
        rect(hx + 6 + shift, hy + 4, 1, 1, "#ffffff");
      }
    }

    // Class headgear
    if (characterClass === "knight") {
      // Full steel helmet + plume
      rect(hx - 1, hy - 1, 12, 4, p.ink);
      rect(hx, hy, 10, 3, p.metal);
      rect(hx + 1, hy, 6, 1, p.metalLight);
      // Helmet crest plume
      const plumeX = baseX - (isSide ? facingX * 2 : 0) + capeSway * 0.5;
      rect(plumeX - 2, hy - 4, 5, 3, p.ink);
      rect(plumeX - 1, hy - 3, 3, 2, p.cape);
      rect(plumeX, hy - 3, 1, 1, p.trim);
      if (!isBack) {
        // Visor slit brow
        rect(hx + 1, hy + 3, 8, 1, p.ink);
        if (!isSide) {
          rect(hx + 4 + facingX, hy + 3, 2, 3, p.metal);
        }
      }
    } else if (characterClass === "mage") {
      // Pointed wizard hat with glowing band
      rect(hx - 2, hy + 1, 14, 2, p.ink);
      rect(hx - 1, hy + 1, 12, 1, p.armor);
      rect(hx + 1, hy - 2, 8, 3, p.ink);
      rect(hx + 2, hy - 1, 6, 2, p.armorDark);
      rect(hx + 2, hy - 1, 4, 1, p.armorLight);
      rect(hx + 3, hy - 4, 5, 2, p.ink);
      rect(hx + 4, hy - 4, 3, 2, p.armor);
      rect(hx + 5 + facingX, hy - 5, 2, 2, p.cape);
      // Hat band & gem
      rect(hx + 1, hy + 1, 8, 1, p.trim);
      if (!isBack) {
        rect(baseX - 1 + facingX, hy, 2, 2, p.glow);
      }
    } else {
      // Ranger hooded cowl with leaf feather
      rect(hx - 1, hy - 1, 12, 4, p.ink);
      rect(hx, hy, 10, 3, p.armorDark);
      rect(hx + 1, hy, 8, 2, p.armor);
      rect(hx + 2, hy, 5, 1, p.armorLight);
      // Side hood wrap
      rect(hx, hy + 2, 1, 5, p.armorDark);
      rect(hx + 9, hy + 2, 1, 5, p.armorDark);
      // Scarf across lower face for cool ranger vibe
      if (!isBack) {
        rect(hx + 1, hy + 6, 8, 2, p.capeDark);
        rect(hx + 2, hy + 6, 6, 1, p.cape);
      }
      // Small feather pin
      const fx = facingX < 0 ? hx + 8 : hx + 1;
      rect(fx, hy - 3, 2, 3, p.trim);
    }
  };

  drawHead();

  // Weapon + Attack VFX
  const drawWeapon = () => {
    const sideSign = facingX === 0 ? 1 : facingX;
    const handX = baseX + (isSide ? sideSign * 4 : sideSign * 6);
    const handY = baseY + 13 - (attackStage === 1 ? 3 : attackStage === 2 ? 0 : 0);

    if (weapon === "blade") {
      if (attackStage === 2) {
        // Horizontal lunge swing + glowing slash arc
        const dir = sideSign;
        rect(handX, handY - 1, dir * 10, 2, p.ink);
        rect(handX + (dir > 0 ? 1 : -9), handY, 8, 1, p.metalLight);
        // Slash crescent VFX
        const arcX = baseX + dir * 7;
        rect(arcX + (dir > 0 ? 2 : -4), baseY + 5, 2, 12, p.glow);
        rect(arcX + (dir > 0 ? 4 : -6), baseY + 7, 2, 8, "#ffffff");
        rect(arcX + (dir > 0 ? 1 : -3), baseY + 4, 2, 2, p.trim);
        rect(arcX + (dir > 0 ? 1 : -3), baseY + 16, 2, 2, p.trim);
      } else {
        // Upright pixel broadsword
        rect(handX - 1, handY - 9, 4, 11, p.ink);
        rect(handX, handY - 8, 2, 8, p.metalLight);
        rect(handX + 1, handY - 8, 1, 7, p.metal);
        rect(handX - 2, handY, 6, 2, p.trim);
        rect(handX, handY + 2, 2, 3, p.armorDark);
        if (attackStage === 3) {
          rect(handX + sideSign * 3, handY - 4, 2, 6, p.glow);
        }
      }
    } else if (weapon === "staff") {
      // Tall arcane staff + glowing crystal orb
      rect(handX, handY - 9, 3, 17, p.ink);
      rect(handX + 1, handY - 8, 1, 15, "#8f6538");
      rect(handX - 1, handY - 12, 5, 4, p.ink);
      rect(handX, handY - 11, 3, 2, p.glow);
      rect(handX + 1, handY - 11, 1, 1, "#ffffff");
      if (attackStage === 2 || attackStage === 3) {
        // Magic burst sparkles
        const bx = handX + sideSign * 4;
        const by = handY - 9;
        rect(bx - 1, by - 2, 4, 4, p.glow);
        rect(bx, by - 1, 2, 2, "#ffffff");
        rect(bx + sideSign * 3, by - 3, 2, 2, p.trim);
        rect(bx + sideSign * 4, by + 2, 2, 2, p.glow);
      }
    } else {
      // Retro blaster + laser bolt on attack
      const dir = sideSign;
      const gx = dir > 0 ? handX - 1 : handX - 5;
      rect(gx, handY - 2, 7, 5, p.ink);
      rect(gx + 1, handY - 1, 5, 2, p.metalLight);
      rect(gx + 1, handY + 1, 3, 1, p.armorDark);
      const muzzleX = dir > 0 ? gx + 6 : gx - 2;
      rect(muzzleX, handY - 1, 2, 2, p.glow);
      if (attackStage === 2) {
        // Muzzle flash + crisp pixel laser bolt
        rect(muzzleX + (dir > 0 ? 1 : -2), handY - 2, 2, 4, "#ffffff");
        rect(muzzleX + (dir > 0 ? 3 : -7), handY - 1, 5, 2, p.glow);
      } else if (attackStage === 3) {
        rect(muzzleX + (dir > 0 ? 5 : -9), handY - 1, 4, 1, p.glow);
      }
    }
  };

  drawWeapon();
}

/* -------------------------------------------------------------------------- */
/* Pure Aseprite JSON Exporter                                                */
/* -------------------------------------------------------------------------- */

/**
 * Generates a valid Aseprite-compatible JSON manifest describing all 8 directions × 4 frames.
 */
export function buildTurntableAsepriteJson(options: {
  characterClass: TurntableClass;
  palette: TurntablePaletteId;
  weapon: TurntableWeapon;
  animation: TurntableAnimation;
  fps?: number;
}): TurntableAsepriteJson {
  const fps = Math.max(1, options.fps ?? 6);
  const duration = Math.round(1000 / fps);
  const frames: Record<string, AsepriteFrameEntry> = {};
  const frameTags: AsepriteFrameTag[] = [];

  const sheetW = TURNTABLE_DIRECTIONS.length * CELL_SIZE;
  const sheetH = FRAMES_PER_ANIM * CELL_SIZE;
  let globalIdx = 0;

  TURNTABLE_DIRECTIONS.forEach((dir, col) => {
    const tagStart = globalIdx;
    for (let f = 0; f < FRAMES_PER_ANIM; f++) {
      const key = `${options.characterClass}-${dir}-${options.animation}-${f}.png`;
      frames[key] = {
        frame: {
          x: col * CELL_SIZE,
          y: f * CELL_SIZE,
          w: CELL_SIZE,
          h: CELL_SIZE,
        },
        rotated: false,
        trimmed: false,
        spriteSourceSize: { x: 0, y: 0, w: CELL_SIZE, h: CELL_SIZE },
        sourceSize: { w: CELL_SIZE, h: CELL_SIZE },
        duration,
      };
      globalIdx++;
    }
    frameTags.push({
      name: `${options.animation}_${dir}`,
      from: tagStart,
      to: globalIdx - 1,
      direction: "forward",
    });
  });

  return {
    frames,
    meta: {
      app: "nibble-ui-pixel-sprite-turntable",
      version: "1.0",
      image: `nibble-${options.characterClass}-${options.palette}-${options.animation}.png`,
      format: "RGBA8888",
      size: { w: sheetW, h: sheetH },
      scale: "1",
      frameTags,
      metaInfo: {
        characterClass: options.characterClass,
        palette: options.palette,
        weapon: options.weapon,
        animation: options.animation,
        directions: TURNTABLE_DIRECTIONS,
        framesPerDirection: FRAMES_PER_ANIM,
        cellSize: CELL_SIZE,
      },
    },
  };
}

/* -------------------------------------------------------------------------- */
/* Clipboard & Sheet Export Helpers                                           */
/* -------------------------------------------------------------------------- */

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // ignore clipboard failures in restricted environments
  }
  return false;
}

function downloadSpriteSheetPng(options: {
  characterClass: TurntableClass;
  palette: TurntablePaletteId;
  weapon: TurntableWeapon;
  animation: TurntableAnimation;
}): boolean {
  if (typeof document === "undefined") return false;
  try {
    const sheet = document.createElement("canvas");
    sheet.width = TURNTABLE_DIRECTIONS.length * CELL_SIZE;
    sheet.height = FRAMES_PER_ANIM * CELL_SIZE;
    const ctx = sheet.getContext("2d");
    if (!ctx) return false;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, sheet.width, sheet.height);

    TURNTABLE_DIRECTIONS.forEach((dir, col) => {
      for (let f = 0; f < FRAMES_PER_ANIM; f++) {
        drawTurntableCharacterFrame(ctx, {
          direction: dir,
          animation: options.animation,
          frame: f,
          characterClass: options.characterClass,
          palette: options.palette,
          weapon: options.weapon,
          offsetX: col * CELL_SIZE,
          offsetY: f * CELL_SIZE,
          scale: 1,
          showShadow: true,
        });
      }
    });

    const dataUrl = sheet.toDataURL("image/png");
    if (!dataUrl || !dataUrl.startsWith("data:image/png")) return false;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `nibble-${options.characterClass}-${options.palette}-${options.animation}-sheet.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}

/* -------------------------------------------------------------------------- */
/* Stage Rendering Helper                                                     */
/* -------------------------------------------------------------------------- */

function renderMainStage(
  canvas: HTMLCanvasElement,
  direction: TurntableDirection,
  animation: TurntableAnimation,
  frame: number,
  characterClass: TurntableClass,
  palette: TurntablePaletteId,
  weapon: TurntableWeapon,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle Bayer dither backdrop band
  drawDitherBand(ctx, 0, 0, canvas.width, canvas.height, "rgba(0,0,0,0)", "rgba(128,128,144,0.12)", 0.35);

  // Pixel pedestal turntable platform
  const cx = canvas.width / 2;
  const cy = canvas.height - 34;
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fillRect(cx - 58, cy + 10, 116, 12);
  ctx.fillStyle = "rgba(65, 72, 92, 0.85)";
  ctx.fillRect(cx - 56, cy, 112, 14);
  ctx.fillStyle = "rgba(155, 165, 190, 0.72)";
  ctx.fillRect(cx - 52, cy - 4, 104, 8);
  ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
  ctx.fillRect(cx - 46, cy - 4, 92, 2);

  // Render facing tick mark on pedestal edge
  const deg = TURNTABLE_DIRECTION_DEGREES[direction];
  const rad = ((deg + 90) * Math.PI) / 180;
  const tickX = Math.round(cx + Math.cos(rad) * 44) - 3;
  const tickY = Math.round(cy + Math.sin(rad) * 4) - 1;
  ctx.fillStyle = "#ffe46b";
  ctx.fillRect(tickX, tickY, 6, 3);

  // Main 32×32 character scaled 5× (=160×160) centered above pedestal
  const scale = 5;
  const spriteSize = CELL_SIZE * scale;
  const ox = Math.round((canvas.width - spriteSize) / 2);
  const oy = Math.round((canvas.height - spriteSize) / 2 - 4);
  drawTurntableCharacterFrame(ctx, {
    direction,
    animation,
    frame,
    characterClass,
    palette,
    weapon,
    offsetX: ox,
    offsetY: oy,
    scale,
    showShadow: true,
  });
}

/* -------------------------------------------------------------------------- */
/* Bilingual Copy (EN / VI)                                                   */
/* -------------------------------------------------------------------------- */

const COPY = {
  en: {
    title: "Pixel Sprite Turntable",
    subtitle: "8-direction character turntable with live animations, outfit swap & Aseprite export.",
    prev: "Prev",
    next: "Next",
    autoRotate: "Auto",
    play: "Play",
    pause: "Pause",
    classLabel: "Class",
    paletteLabel: "Palette",
    weaponLabel: "Weapon",
    animLabel: "Animation",
    fpsLabel: "FPS",
    stripLabel: "8-Angle Strip",
    copyJson: "Copy Aseprite JSON",
    downloadSheet: "Download Sprite Sheet PNG",
    copiedJson: "Copied Aseprite JSON!",
    downloadedSheet: "Downloaded 8×4 sprite sheet!",
    ariaStage: "Zoomed pixel character turntable preview",
    ariaCompass: "8-direction facing compass",
    classes: { knight: "Knight", mage: "Mage", ranger: "Ranger" },
    weapons: { blade: "Blade", staff: "Staff", blaster: "Blaster" },
    anims: { idle: "Idle", walk: "Walk", run: "Run", attack: "Attack" },
  },
  vi: {
    title: "Bàn Xoay Sprite 8 Hướng",
    subtitle: "Nhân vật pixel 8 hướng có hoạt ảnh trực tiếp, đổi trang bị & xuất chuẩn Aseprite.",
    prev: "Trái",
    next: "Phải",
    autoRotate: "Tự xoay",
    play: "Chạy",
    pause: "Dừng",
    classLabel: "Hệ phái",
    paletteLabel: "Bảng màu",
    weaponLabel: "Vũ khí",
    animLabel: "Hoạt ảnh",
    fpsLabel: "FPS",
    stripLabel: "Dải 8 góc nhìn",
    copyJson: "Copy Aseprite JSON",
    downloadSheet: "Tải Sprite Sheet PNG",
    copiedJson: "Đã chép Aseprite JSON!",
    downloadedSheet: "Đã tải sprite sheet 8×4!",
    ariaStage: "Sân khấu phóng to nhân vật pixel xoay 8 hướng",
    ariaCompass: "La bàn chọn 8 hướng nhìn",
    classes: { knight: "Hiệp sĩ", mage: "Pháp sư", ranger: "Cung thủ" },
    weapons: { blade: "Kiếm", staff: "Trượng", blaster: "Súng tia" },
    anims: { idle: "Đứng yên", walk: "Đi bộ", run: "Chạy", attack: "Tấn công" },
  },
} as const;

const COMPASS_GRID: readonly (TurntableDirection | "AUTO")[] = [
  "NW",
  "N",
  "NE",
  "W",
  "AUTO",
  "E",
  "SW",
  "S",
  "SE",
];

/* -------------------------------------------------------------------------- */
/* Thumbnail Canvas Helper                                                    */
/* -------------------------------------------------------------------------- */

function AngleThumbCanvas({
  direction,
  animation,
  frame,
  characterClass,
  palette,
  weapon,
}: {
  direction: TurntableDirection;
  animation: TurntableAnimation;
  frame: number;
  characterClass: TurntableClass;
  palette: TurntablePaletteId;
  weapon: TurntableWeapon;
}) {
  const ref = React.useRef<HTMLCanvasElement | null>(null);
  React.useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawTurntableCharacterFrame(ctx, {
      direction,
      animation,
      frame,
      characterClass,
      palette,
      weapon,
      scale: 1,
      showShadow: true,
    });
  }, [direction, animation, frame, characterClass, palette, weapon]);

  return (
    <canvas
      ref={ref}
      width={CELL_SIZE}
      height={CELL_SIZE}
      className="nb-pixelated mx-auto block h-10 w-10 sm:h-11 sm:w-11"
      style={{ imageRendering: "pixelated" }}
      aria-hidden="true"
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

export function PixelSpriteTurntable({
  defaultDirection = "S",
  defaultAnimation = "idle",
  defaultClass = "knight",
  defaultPalette = "crimson-guard",
  defaultWeapon = "blade",
  defaultFps = 6,
  defaultPlaying = true,
  defaultAutoRotate = false,
  locale = "en",
  className,
  onConfigChange,
}: PixelSpriteTurntableProps) {
  const copy = COPY[locale];
  const { playSound } = usePixelSound();

  const [direction, setDirection] = React.useState<TurntableDirection>(defaultDirection);
  const [animation, setAnimation] = React.useState<TurntableAnimation>(defaultAnimation);
  const [characterClass, setCharacterClass] = React.useState<TurntableClass>(defaultClass);
  const [palette, setPalette] = React.useState<TurntablePaletteId>(defaultPalette);
  const [weapon, setWeapon] = React.useState<TurntableWeapon>(defaultWeapon);
  const [fps, setFps] = React.useState<4 | 6 | 8 | 12>(defaultFps);
  const [playing, setPlaying] = React.useState<boolean>(defaultPlaying);
  const [autoRotate, setAutoRotate] = React.useState<boolean>(defaultAutoRotate);
  const [frame, setFrame] = React.useState<number>(0);
  const [status, setStatus] = React.useState<string>("");

  const stageRef = React.useRef<HTMLCanvasElement | null>(null);
  const lastFrameIdxRef = React.useRef<number>(-1);
  const lastRotateStepRef = React.useRef<number>(0);
  const dirRef = React.useRef(direction);
  dirRef.current = direction;

  const emitConfig = React.useCallback(
    (overrides: Partial<{
      direction: TurntableDirection;
      animation: TurntableAnimation;
      characterClass: TurntableClass;
      palette: TurntablePaletteId;
      weapon: TurntableWeapon;
    }>) => {
      onConfigChange?.({
        direction: overrides.direction ?? direction,
        animation: overrides.animation ?? animation,
        characterClass: overrides.characterClass ?? characterClass,
        palette: overrides.palette ?? palette,
        weapon: overrides.weapon ?? weapon,
      });
    },
    [onConfigChange, direction, animation, characterClass, palette, weapon],
  );

  // Viewport-aware animation & auto-rotate loop (freezes cleanly off-screen & when hidden!)
  React.useEffect(() => {
    const canvas = stageRef.current;
    if (!canvas) return;
    lastFrameIdxRef.current = -1;
    lastRotateStepRef.current = 0;

    return startViewportRafLoop({
      element: canvas,
      enabled: playing || autoRotate,
      targetFps: Math.max(fps, autoRotate ? 2 : fps),
      initialTime: 0,
      onFrame: (elapsedSec) => {
        if (playing) {
          const nextFrame = Math.floor(elapsedSec * fps) % FRAMES_PER_ANIM;
          if (nextFrame !== lastFrameIdxRef.current) {
            lastFrameIdxRef.current = nextFrame;
            setFrame(nextFrame);
          }
        }
        if (autoRotate) {
          const rotateStep = Math.floor(elapsedSec / 0.65);
          if (rotateStep > lastRotateStepRef.current) {
            lastRotateStepRef.current = rotateStep;
            const currentIdx = TURNTABLE_DIRECTIONS.indexOf(dirRef.current);
            const nextDir = TURNTABLE_DIRECTIONS[(currentIdx + 1) % TURNTABLE_DIRECTIONS.length];
            setDirection(nextDir);
          }
        }
      },
    });
  }, [playing, autoRotate, fps]);

  // Synchronous stage paint whenever any visual parameter changes
  React.useEffect(() => {
    const canvas = stageRef.current;
    if (!canvas) return;
    renderMainStage(canvas, direction, animation, frame, characterClass, palette, weapon);
  }, [direction, animation, frame, characterClass, palette, weapon]);

  const stepDirection = (delta: number) => {
    const idx = TURNTABLE_DIRECTIONS.indexOf(direction);
    const next =
      TURNTABLE_DIRECTIONS[
        (idx + delta + TURNTABLE_DIRECTIONS.length) % TURNTABLE_DIRECTIONS.length
      ];
    setDirection(next);
    emitConfig({ direction: next });
    playSound("click");
  };

  const handleSelectDirection = (next: TurntableDirection) => {
    setDirection(next);
    setAutoRotate(false);
    emitConfig({ direction: next });
    playSound("blip");
  };

  const handleCopyJson = async () => {
    const manifest = buildTurntableAsepriteJson({
      characterClass,
      palette,
      weapon,
      animation,
      fps,
    });
    await copyTextSafe(JSON.stringify(manifest, null, 2));
    setStatus(copy.copiedJson);
    playSound("confirm");
  };

  const handleDownloadSheet = () => {
    downloadSpriteSheetPng({
      characterClass,
      palette,
      weapon,
      animation,
    });
    setStatus(copy.downloadedSheet);
    playSound("success");
  };

  const deg = TURNTABLE_DIRECTION_DEGREES[direction];

  return (
    <section
      data-slot="pixel-sprite-turntable"
      data-direction={direction}
      data-animation={animation}
      data-class={characterClass}
      data-palette={palette}
      data-weapon={weapon}
      className={cn(
        "nb-frame w-full max-w-full overflow-hidden p-3 sm:p-4",
        "flex flex-col gap-3",
        className,
      )}
    >
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-2 border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] pb-2.5">
        <div className="min-w-0">
          <h3 className="nb-font-display text-base font-bold leading-tight text-[var(--nb-fg)] sm:text-lg">
            {copy.title}
          </h3>
          <p className="mt-0.5 text-[11px] leading-snug text-[var(--nb-muted)]">
            {copy.subtitle}
          </p>
        </div>

        <div className="nb-font-mono flex shrink-0 items-center gap-1.5 text-[11px]">
          <span
            data-slot="turntable-angle-badge"
            className="border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2 py-0.5 font-bold text-[var(--nb-fg)]"
          >
            {direction} · {deg}°
          </span>
          <span className="border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-0.5 text-[var(--nb-muted)]">
            F{frame + 1}/{FRAMES_PER_ANIM}
          </span>
        </div>
      </header>

      {/* Main Turntable Stage + 8-Direction Compass */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
        {/* Stage */}
        <div className="nb-inset flex flex-col items-center justify-center gap-2 bg-[var(--nb-surface-alt)] p-2.5">
          <canvas
            ref={stageRef}
            width={192}
            height={192}
            role="img"
            aria-label={copy.ariaStage}
            data-slot="turntable-stage-canvas"
            className="nb-pixelated block h-44 w-44 max-w-full sm:h-48 sm:w-48"
            style={{ imageRendering: "pixelated" }}
          />
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => stepDirection(-1)}
              className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--nb-fg)]"
            >
              ◀ {copy.prev}
            </button>
            <button
              type="button"
              aria-pressed={playing}
              onClick={() => {
                setPlaying((v) => !v);
                playSound("toggle");
              }}
              className={cn(
                "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-[var(--nb-border)] px-2.5 py-1 text-[11px] font-bold",
                playing
                  ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                  : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
              )}
            >
              {playing ? copy.pause : copy.play}
            </button>
            <button
              type="button"
              onClick={() => stepDirection(1)}
              className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--nb-fg)]"
            >
              {copy.next} ▶
            </button>
          </div>
        </div>

        {/* 8-Direction Compass Dial */}
        <div className="flex flex-col items-center justify-center gap-2">
          <div
            role="group"
            aria-label={copy.ariaCompass}
            className="grid grid-cols-3 gap-1.5"
          >
            {COMPASS_GRID.map((entry) => {
              if (entry === "AUTO") {
                return (
                  <button
                    key="AUTO"
                    type="button"
                    aria-pressed={autoRotate}
                    onClick={() => {
                      setAutoRotate((v) => !v);
                      playSound("toggle");
                    }}
                    className={cn(
                      "nb-interactive nb-font-display h-11 w-11 border-[length:var(--nb-border-width)] border-[var(--nb-border)] text-[10px] font-bold leading-none sm:h-12 sm:w-12",
                      autoRotate
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                    )}
                  >
                    {copy.autoRotate}
                  </button>
                );
              }
              const active = direction === entry;
              return (
                <button
                  key={entry}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectDirection(entry)}
                  className={cn(
                    "nb-interactive nb-font-mono flex h-11 w-11 flex-col items-center justify-center border-[length:var(--nb-border-width)] border-[var(--nb-border)] leading-tight sm:h-12 sm:w-12",
                    active
                      ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                  )}
                >
                  <span className="text-[11px] font-bold">{entry}</span>
                  <span className="text-[9px] opacity-80">
                    {TURNTABLE_DIRECTION_DEGREES[entry]}°
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live 8-Angle Strip Preview */}
      <div className="flex flex-col gap-1.5">
        <span className="nb-font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
          {copy.stripLabel}
        </span>
        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
          {TURNTABLE_DIRECTIONS.map((dir) => {
            const active = direction === dir;
            return (
              <button
                key={dir}
                type="button"
                aria-pressed={active}
                aria-label={`${dir} ${TURNTABLE_DIRECTION_DEGREES[dir]}°`}
                onClick={() => handleSelectDirection(dir)}
                className={cn(
                  "nb-interactive flex flex-col items-center justify-center gap-0.5 border-[length:var(--nb-border-width)] p-1",
                  active
                    ? "border-[var(--nb-accent)] bg-[var(--nb-surface-alt)]"
                    : "border-[var(--nb-border)] bg-[var(--nb-surface)]",
                )}
              >
                <AngleThumbCanvas
                  direction={dir}
                  animation={animation}
                  frame={frame}
                  characterClass={characterClass}
                  palette={palette}
                  weapon={weapon}
                />
                <span className="nb-font-mono text-[9px] font-bold text-[var(--nb-fg)]">
                  {dir}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Outfit, Weapon, Animation & FPS Controls */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {/* Class */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="nb-font-mono min-w-14 text-[10px] font-bold uppercase text-[var(--nb-muted)]">
            {copy.classLabel}
          </span>
          {TURNTABLE_CLASSES.map((cls) => {
            const active = characterClass === cls;
            return (
              <button
                key={cls}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setCharacterClass(cls);
                  emitConfig({ characterClass: cls });
                  playSound("blip");
                }}
                className={cn(
                  "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                  active
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                )}
              >
                {copy.classes[cls]}
              </button>
            );
          })}
        </div>

        {/* Weapon */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="nb-font-mono min-w-14 text-[10px] font-bold uppercase text-[var(--nb-muted)]">
            {copy.weaponLabel}
          </span>
          {TURNTABLE_WEAPONS.map((wpn) => {
            const active = weapon === wpn;
            return (
              <button
                key={wpn}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setWeapon(wpn);
                  emitConfig({ weapon: wpn });
                  playSound("blip");
                }}
                className={cn(
                  "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                  active
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                )}
              >
                {copy.weapons[wpn]}
              </button>
            );
          })}
        </div>

        {/* Animation */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="nb-font-mono min-w-14 text-[10px] font-bold uppercase text-[var(--nb-muted)]">
            {copy.animLabel}
          </span>
          {TURNTABLE_ANIMATIONS.map((anim) => {
            const active = animation === anim;
            return (
              <button
                key={anim}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setAnimation(anim);
                  emitConfig({ animation: anim });
                  playSound("click");
                }}
                className={cn(
                  "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                  active
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                )}
              >
                {copy.anims[anim]}
              </button>
            );
          })}
        </div>

        {/* FPS */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="nb-font-mono min-w-14 text-[10px] font-bold uppercase text-[var(--nb-muted)]">
            {copy.fpsLabel}
          </span>
          {([4, 6, 8, 12] as const).map((rate) => {
            const active = fps === rate;
            return (
              <button
                key={rate}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setFps(rate);
                  playSound("click");
                }}
                className={cn(
                  "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                  active
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                )}
              >
                {rate}
              </button>
            );
          })}
        </div>
      </div>

      {/* Outfit Palette Swatches */}
      <div
        role="group"
        aria-label={copy.paletteLabel}
        className="flex flex-wrap items-center gap-1.5"
      >
        <span className="nb-font-mono min-w-14 text-[10px] font-bold uppercase text-[var(--nb-muted)]">
          {copy.paletteLabel}
        </span>
        {TURNTABLE_PALETTES.map((pal) => {
          const active = palette === pal.id;
          return (
            <button
              key={pal.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setPalette(pal.id);
                emitConfig({ palette: pal.id });
                playSound("blip");
              }}
              className={cn(
                "nb-interactive flex items-center gap-1.5 border-[length:var(--nb-border-width)] border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                active
                  ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                  : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
              )}
            >
              <span
                aria-hidden="true"
                className="inline-flex h-3 w-6 shrink-0 overflow-hidden border border-[var(--nb-border)]"
              >
                <span className="h-full w-1/3" style={{ backgroundColor: pal.armor }} />
                <span className="h-full w-1/3" style={{ backgroundColor: pal.cape }} />
                <span className="h-full w-1/3" style={{ backgroundColor: pal.trim }} />
              </span>
              <span className="nb-font-mono whitespace-nowrap">{pal.label[locale]}</span>
            </button>
          );
        })}
      </div>

      {/* Export Bar */}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t-[length:var(--nb-border-width)] border-[var(--nb-border)] pt-2.5">
        <div className="min-w-0">
          {status ? (
            <span
              role="status"
              aria-live="polite"
              className="nb-font-mono text-[11px] font-bold text-[var(--nb-success)]"
            >
              {status}
            </span>
          ) : (
            <span className="nb-font-mono text-[11px] text-[var(--nb-muted)]">
              32×32 · 8×4 sheet (256×128 px)
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyJson}
            className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--nb-fg)]"
          >
            {copy.copyJson}
          </button>
          <button
            type="button"
            onClick={handleDownloadSheet}
            className="nb-interactive nb-font-display border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-accent)] px-2.5 py-1 text-[11px] font-bold text-[var(--nb-accent-fg)]"
          >
            {copy.downloadSheet}
          </button>
        </div>
      </footer>
    </section>
  );
}
