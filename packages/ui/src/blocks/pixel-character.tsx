/**
 * @registry
 * name="pixel-character"
 * type="block"
 * title="Pixel Character"
 * description="Six original 16x16 multi-color pixel art game characters (knight, mage, robot, cat, slime, astronaut) with 5 animated actions, speech bubbles, mini HP bars, and accent tinting."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export type PixelCharacterKind =
  | "knight"
  | "mage"
  | "robot"
  | "cat"
  | "slime"
  | "astronaut";

export type PixelCharacterAction =
  | "idle"
  | "walk"
  | "jump"
  | "attack"
  | "celebrate";

export interface PixelCharacterProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  character?: PixelCharacterKind;
  action?: PixelCharacterAction;
  facing?: "left" | "right";
  size?: number;
  accentColor?: string;
  speech?: string;
  hp?: number;
  maxHp?: number;
  name?: string;
  animated?: boolean;
  className?: string;
}

interface CharacterSpec {
  defaultAccent: string;
  palette: Record<string, string>;
  idle: string[];
  idleBob: string[];
  walkA: string[];
  walkB: string[];
  attack: string[];
  label: string;
}

const SPRITE_SPECS: Record<PixelCharacterKind, CharacterSpec> = {
  knight: {
    label: "Knight",
    defaultAccent: "#e11d48",
    palette: {
      O: "#17141f", // outline
      S: "#cbd5e1", // steel mid
      L: "#f8fafc", // steel light
      D: "#64748b", // steel dark
      A: "#e11d48", // plume & shield accent
      G: "#facc15", // gold trim
      B: "#334155", // visor/boots
      W: "#92400e", // sword hilt
    },
    idle: [
      "......AAAA......",
      ".....AAOOAA.....",
      "....OOLLLLOO....",
      "...OLLSSSSSSO...",
      "...OLSOBBOSLO...",
      "...OLSSSSSSLO...",
      "....OODGGDOO....",
      "..OOOSSLLSSO.O..",
      ".OAOOSSLLSSO.LO.",
      ".OAGOSGGGGSO.LO.",
      ".OAOOSSLLSSO.WO.",
      "..OO.OSSSSO..O..",
      ".....OS..SO.....",
      ".....OB..BO.....",
      "....OOB..BOO....",
      "................",
    ],
    idleBob: [
      "................",
      "......AAAA......",
      ".....AAOOAA.....",
      "....OOLLLLOO....",
      "...OLLSSSSSSO...",
      "...OLSOBBOSLO...",
      "...OLSSSSSSLO...",
      "....OODGGDOO....",
      "..OOOSSLLSSO.O..",
      ".OAOOSSLLSSO.LO.",
      ".OAGOSGGGGSO.LO.",
      ".OAOOSSLLSSO.WO.",
      "..OO.OSSSSO..O..",
      ".....OS..SO.....",
      "....OOB..BOO....",
      "................",
    ],
    walkA: [
      "......AAAA......",
      ".....AAOOAA.....",
      "....OOLLLLOO....",
      "...OLLSSSSSSO...",
      "...OLSOBBOSLO...",
      "...OLSSSSSSLO...",
      "....OODGGDOO....",
      "..OOOSSLLSSO.O..",
      ".OAOOSSLLSSO.LO.",
      ".OAGOSGGGGSO.LO.",
      ".OAOOSSLLSSO.WO.",
      "..OO.OSSSSO..O..",
      "....OS...SO.....",
      "...OOB....BO....",
      "..........BOO...",
      "................",
    ],
    walkB: [
      "......AAAA......",
      ".....AAOOAA.....",
      "....OOLLLLOO....",
      "...OLLSSSSSSO...",
      "...OLSOBBOSLO...",
      "...OLSSSSSSLO...",
      "....OODGGDOO....",
      "..OOOSSLLSSO.O..",
      ".OAOOSSLLSSO.LO.",
      ".OAGOSGGGGSO.LO.",
      ".OAOOSSLLSSO.WO.",
      "..OO.OSSSSO..O..",
      ".....OS...SO....",
      "....OB....BOO...",
      "...OOB..........",
      "................",
    ],
    attack: [
      "......AAAA......",
      ".....AAOOAA.....",
      "....OOLLLLOO....",
      "...OLLSSSSSSO...",
      "...OLSOBBOSLO...",
      "...OLSSSSSSLO...",
      "....OODGGDOO..L.",
      "..OOOSSLLSSOOOLL",
      ".OAOOSSLLSSOWWLL",
      ".OAGOSGGGGSOOOLL",
      ".OAOOSSLLSSO..L.",
      "..OO.OSSSSO.....",
      "....OS...SO.....",
      "...OOB...BOO....",
      "................",
      "................",
    ],
  },
  mage: {
    label: "Mage",
    defaultAccent: "#7c3aed",
    palette: {
      O: "#17141f",
      A: "#7c3aed", // cloak & hat accent
      L: "#a78bfa", // cloak light
      D: "#4c1d95", // cloak dark
      G: "#facc15", // gold band/stars
      E: "#38bdf8", // glowing orb/eyes
      C: "#fde68a", // face glow
      W: "#78350f", // staff wood
    },
    idle: [
      ".......OO.......",
      "......OAAO......",
      ".....OALAAO.....",
      "....OAGGGGGO....",
      "..OOAAALAAAAOO..",
      "...OODDDDDDOO...",
      "...OOCEOCEOOO...",
      "...OODDDDDDOO...",
      "....OOALAAOO..E.",
      "...OOALLLAAOOEO.",
      "...OALAGALAAOWO.",
      "...OALAAALAAOWO.",
      "..OOADAAADAAOWO.",
      "..OODDDDDDDDOOO.",
      "....OO...OO..O..",
      "................",
    ],
    idleBob: [
      "................",
      ".......OO.......",
      "......OAAO......",
      ".....OALAAO.....",
      "....OAGGGGGO....",
      "..OOAAALAAAAOO..",
      "...OODDDDDDOO...",
      "...OOCEOCEOOO...",
      "...OODDDDDDOO.E.",
      "....OOALAAOO.EO.",
      "...OOALLLAAOOWO.",
      "...OALAGALAAOWO.",
      "...OALAAALAAOWO.",
      "..OOADAAADAAOOO.",
      "..OODDDDDDDDO...",
      "................",
    ],
    walkA: [
      ".......OO.......",
      "......OAAO......",
      ".....OALAAO.....",
      "....OAGGGGGO....",
      "..OOAAALAAAAOO..",
      "...OODDDDDDOO...",
      "...OOCEOCEOOO...",
      "...OODDDDDDOO...",
      "....OOALAAOO..E.",
      "...OOALLLAAOOEO.",
      "...OALAGALAAOWO.",
      "...OALAAALAAOWO.",
      "..OOADAAADAAOWO.",
      "...OODDD.DDDOOO.",
      "..OO......OO.O..",
      "................",
    ],
    walkB: [
      ".......OO.......",
      "......OAAO......",
      ".....OALAAO.....",
      "....OAGGGGGO....",
      "..OOAAALAAAAOO..",
      "...OODDDDDDOO...",
      "...OOCEOCEOOO...",
      "...OODDDDDDOO...",
      "....OOALAAOO..E.",
      "...OOALLLAAOOEO.",
      "...OALAGALAAOWO.",
      "...OALAAALAAOWO.",
      "..OOADAAADAAOWO.",
      "..OODDD.DDDOOOO.",
      "....OO....OO.O..",
      "................",
    ],
    attack: [
      ".......OO.......",
      "......OAAO......",
      ".....OALAAO.....",
      "....OAGGGGGO....",
      "..OOAAALAAAAOO..",
      "...OODDDDDDOO...",
      "...OOCEOCEOOO.G.",
      "...OODDDDDDOOEEE",
      "....OOALAAOOWEEE",
      "...OOALLLAAOOWG.",
      "...OALAGALAAO...",
      "...OALAAALAAO...",
      "..OOADAAADAAO...",
      "..OODDDDDDDDO...",
      "....OO...OO.....",
      "................",
    ],
  },
  robot: {
    label: "Robot",
    defaultAccent: "#06b6d4",
    palette: {
      O: "#17141f",
      S: "#cbd5e1", // brushed metal
      L: "#f1f5f9", // metal highlight
      D: "#64748b", // shadow metal
      K: "#0f172a", // CRT screen
      A: "#06b6d4", // LED accent
      G: "#facc15", // antenna tip
    },
    idle: [
      ".......GG.......",
      ".......OO.......",
      "...OOOOOOOOLO...",
      "..OLLLLLLLLSSO..",
      "..OLKKKKKKKKSO..",
      "..OLKAAKKAAKSO..",
      "..OLKKKKKKKKSO..",
      "..ODDDDDDDDDDO..",
      "....OOOSSOOO....",
      "..OOSSLLLLSSOO..",
      ".ODOSLAGGALSODO.",
      ".ODOSLAAAALSODO.",
      "..OOSSLLLLSSOO..",
      "....OOD..DOO....",
      "....OOD..DOO....",
      "................",
    ],
    idleBob: [
      "................",
      ".......AA.......",
      ".......OO.......",
      "...OOOOOOOOLO...",
      "..OLLLLLLLLSSO..",
      "..OLKKKKKKKKSO..",
      "..OLKAAKKAAKSO..",
      "..OLKKKKKKKKSO..",
      "..ODDDDDDDDDDO..",
      "..OOSSLLLLSSOO..",
      ".ODOSLAGGALSODO.",
      ".ODOSLAAAALSODO.",
      "..OOSSLLLLSSOO..",
      "....OOD..DOO....",
      "...OODD..DDOO...",
      "................",
    ],
    walkA: [
      ".......GG.......",
      ".......OO.......",
      "...OOOOOOOOLO...",
      "..OLLLLLLLLSSO..",
      "..OLKKKKKKKKSO..",
      "..OLKAAKKAAKSO..",
      "..OLKKKKKKKKSO..",
      "..ODDDDDDDDDDO..",
      "....OOOSSOOO....",
      "..OOSSLLLLSSOO..",
      ".ODOSLAGGALSODO.",
      ".ODOSLAAAALSODO.",
      "..OOSSLLLLSSOO..",
      "...OOD....DOO...",
      "..OOD......DOO..",
      "................",
    ],
    walkB: [
      ".......GG.......",
      ".......OO.......",
      "...OOOOOOOOLO...",
      "..OLLLLLLLLSSO..",
      "..OLKKKKKKKKSO..",
      "..OLKAAKKAAKSO..",
      "..OLKKKKKKKKSO..",
      "..ODDDDDDDDDDO..",
      "....OOOSSOOO....",
      "..OOSSLLLLSSOO..",
      ".ODOSLAGGALSODO.",
      ".ODOSLAAAALSODO.",
      "..OOSSLLLLSSOO..",
      "....OOD..DOO....",
      "...OOD...DOO....",
      "................",
    ],
    attack: [
      ".......AA.......",
      ".......OO.......",
      "...OOOOOOOOLO...",
      "..OLLLLLLLLSSO..",
      "..OLKKKKKKKKSO..",
      "..OLKGGKKGGKSOGG",
      "..OLKKKKKKKKSOAA",
      "..ODDDDDDDDDDOAA",
      "....OOOSSOOO.G..",
      "..OOSSLLLLSSOO..",
      ".ODOSLAGGALSODO.",
      ".ODOSLAAAALSODO.",
      "..OOSSLLLLSSOO..",
      "....OOD..DOO....",
      "....OOD..DOO....",
      "................",
    ],
  },
  cat: {
    label: "Cat",
    defaultAccent: "#f97316",
    palette: {
      O: "#17141f",
      A: "#f97316", // orange fur accent
      D: "#c2410c", // tabby stripe
      C: "#fff7ed", // cream belly/paws
      P: "#f472b6", // pink nose/ears
      E: "#1e293b", // eyes
    },
    idle: [
      "...OO......OO...",
      "..OAPO....OPAO..",
      "..OAAOOOOOOAAO..",
      "..OADAAAAAADAO..",
      "..OAAEAACAEAAO..",
      "..OAAACPPCCAAO..",
      "...OOCCCCCCOO...",
      "....OAAAADAO.OO.",
      "...OAACCCAAOOAO.",
      "...OAACCCAAAOO..",
      "...OAADCCAAAO...",
      "...OAAACCCAAO...",
      "....OCC..CCO....",
      "....OCC..CCO....",
      "....OOO..OOO....",
      "................",
    ],
    idleBob: [
      "................",
      "...OO......OO...",
      "..OAPO....OPAO..",
      "..OAAOOOOOOAAO..",
      "..OADAAAAAADAO..",
      "..OAAEAACAEAAO..",
      "..OAAACPPCCAAO..",
      "...OOCCCCCCOO.O.",
      "....OAAAADAO.OA.",
      "...OAACCCAAOOAO.",
      "...OAACCCAAAOO..",
      "...OAADCCAAAO...",
      "...OAAACCCAAO...",
      "....OCC..CCO....",
      "....OOO..OOO....",
      "................",
    ],
    walkA: [
      "...OO......OO...",
      "..OAPO....OPAO..",
      "..OAAOOOOOOAAO..",
      "..OADAAAAAADAO..",
      "..OAAEAACAEAAO..",
      "..OAAACPPCCAAO..",
      "...OOCCCCCCOO...",
      "....OAAAADAO..O.",
      "...OAACCCAAOOAO.",
      "...OAACCCAAAOO..",
      "...OAADCCAAAO...",
      "...OAAACCCAAO...",
      "...OCC....CCO...",
      "..OCC......CCO..",
      "..OOO......OOO..",
      "................",
    ],
    walkB: [
      "...OO......OO...",
      "..OAPO....OPAO..",
      "..OAAOOOOOOAAO..",
      "..OADAAAAAADAO..",
      "..OAAEAACAEAAO..",
      "..OAAACPPCCAAO..",
      "...OOCCCCCCOO...",
      "....OAAAADAO.O..",
      "...OAACCCAAOOAO.",
      "...OAACCCAAAOO..",
      "...OAADCCAAAO...",
      "...OAAACCCAAO...",
      "....OCC..CCO....",
      ".....CC..CC.....",
      ".....OO..OO.....",
      "................",
    ],
    attack: [
      "...OO......OO...",
      "..OAPO....OPAO..",
      "..OAAOOOOOOAAO..",
      "..OADAAAAAADAO..",
      "..OAAEAACAEAAO..",
      "..OAAACPPCCAAO..",
      "...OOCCCCCCOO.C.",
      "....OAAAADAO.CCC",
      "...OAACCCAAOO.C.",
      "...OAACCCAAAO...",
      "...OAADCCAAAO...",
      "...OAAACCCAAO...",
      "....OCC..CCO....",
      "...OCC....CCO...",
      "................",
      "................",
    ],
  },
  slime: {
    label: "Slime",
    defaultAccent: "#10b981",
    palette: {
      O: "#064e3b", // deep green outline
      A: "#10b981", // slime body accent
      L: "#6ee7b7", // highlight
      D: "#047857", // lower shadow
      W: "#ffffff", // specular gleam
      E: "#0f172a", // eyes
      P: "#fb7185", // rosy cheeks
    },
    idle: [
      "................",
      "................",
      "................",
      "......OOOO......",
      "....OOLLLLOO....",
      "...OLWWLLLLAO...",
      "..OLWLAAAAAAAO..",
      "..OAAAAAAAAAAA..",
      "..OAAEEAAEEAAO..",
      ".OOAPAAAAAAAPAO.",
      ".OAAAAAAAAAAAADO",
      ".OADDDDDDDDDDDO.",
      "..OODDDDDDDDOO..",
      "...OOOOOOOOOO...",
      "................",
      "................",
    ],
    idleBob: [
      "................",
      "................",
      "................",
      "................",
      "................",
      ".....OOOOOO.....",
      "...OOLLLLLLOO...",
      "..OLWWLLAAAAAO..",
      "..OAAAAAAAAAAO..",
      ".OOAAEEAAEEAAOO.",
      ".OAPAAAAAAAAAPAO",
      ".OADDDDDDDDDDDAO",
      ".OODDDDDDDDDDOO.",
      "..OOOOOOOOOOOO..",
      "................",
      "................",
    ],
    walkA: [
      "................",
      "................",
      "......OOOO......",
      "....OOLLLLOO....",
      "...OLWWLLLLAO...",
      "..OLWLAAAAAAAO..",
      "..OAAAAAAAAAAA..",
      "..OAAEEAAEEAAO..",
      "..OAPAAAAAAAPAO.",
      "..OAAAAAAAAAAA..",
      "...OADDDDDDDO...",
      "...OODDDDDDOO...",
      "....OOOOOOOO....",
      "................",
      "................",
      "................",
    ],
    walkB: [
      "................",
      "................",
      "................",
      "................",
      "................",
      "....OOOOOOOO....",
      "..OOLLLLLLLLOO..",
      ".OLWWLLAAAAAAAO.",
      ".OAAAAAAAAAAAAAO",
      ".OAAAEEAAEEAAAAO",
      "OOAPAAAAAAAAAPAO",
      "OADDDDDDDDDDDDAO",
      "OODDDDDDDDDDDDOO",
      ".OOOOOOOOOOOOOO.",
      "................",
      "................",
    ],
    attack: [
      "................",
      "................",
      "......OOOO......",
      "....OOLLLLOO....",
      "...OLWWLLLLAO...",
      "..OLWLAAAAAAAOL.",
      "..OAAAAAAAAAAAWW",
      "..OAAEEAAEEAAOLL",
      ".OOAPAAAAAAAPAWW",
      ".OAAAAAAAAAAAOL.",
      ".OADDDDDDDDDDDO.",
      "..OODDDDDDDDOO..",
      "...OOOOOOOOOO...",
      "................",
      "................",
      "................",
    ],
  },
  astronaut: {
    label: "Astronaut",
    defaultAccent: "#f97316",
    palette: {
      O: "#1e293b", // crisp dark outline
      W: "#f8fafc", // spacesuit white
      S: "#cbd5e1", // suit shade
      G: "#f59e0b", // gold visor
      Y: "#fef08a", // visor highlight
      A: "#f97316", // mission stripe/pack accent
      D: "#475569", // boots & gloves
    },
    idle: [
      ".....OOOOOO.....",
      "....OWWWWWWO....",
      "...OWOYYYYOWO...",
      "...OWOGGGGOWO...",
      "...OWOGGGGOWO...",
      "...OWOOOOOOWO...",
      "....OWSSSSWO....",
      "..OAAWWWWWWSSO..",
      ".ODAAWAAAWWSDDO.",
      ".ODOOWWWWWWOODO.",
      ".ODOOWSSSSWOODO.",
      "..OO.WWWWWW..O..",
      ".....WW..WW.....",
      ".....SS..SS.....",
      "....OOD..DOO....",
      "................",
    ],
    idleBob: [
      "................",
      ".....OOOOOO.....",
      "....OWWWWWWO....",
      "...OWOYYYYOWO...",
      "...OWOGGGGOWO...",
      "...OWOGGGGOWO...",
      "...OWOOOOOOWO...",
      "....OWSSSSWO....",
      "..OAAWWWWWWSSO..",
      ".ODAAWAAAWWSDDO.",
      ".ODOOWWWWWWOODO.",
      ".ODOOWSSSSWOODO.",
      "..OO.WWWWWW..O..",
      ".....WW..WW.....",
      "....OOD..DOO....",
      "................",
    ],
    walkA: [
      ".....OOOOOO.....",
      "....OWWWWWWO....",
      "...OWOYYYYOWO...",
      "...OWOGGGGOWO...",
      "...OWOGGGGOWO...",
      "...OWOOOOOOWO...",
      "....OWSSSSWO....",
      "..OAAWWWWWWSSO..",
      ".ODAAWAAAWWSDDO.",
      ".ODOOWWWWWWOODO.",
      ".ODOOWSSSSWOODO.",
      "..OO.WWWWWW..O..",
      "....WW....WW....",
      "...OOD.....DO...",
      "...........DOO..",
      "................",
    ],
    walkB: [
      ".....OOOOOO.....",
      "....OWWWWWWO....",
      "...OWOYYYYOWO...",
      "...OWOGGGGOWO...",
      "...OWOGGGGOWO...",
      "...OWOOOOOOWO...",
      "....OWSSSSWO....",
      "..OAAWWWWWWSSO..",
      ".ODAAWAAAWWSDDO.",
      ".ODOOWWWWWWOODO.",
      ".ODOOWSSSSWOODO.",
      "..OO.WWWWWW..O..",
      ".....WW....WW...",
      "....OD.....DOO..",
      "...OOD..........",
      "................",
    ],
    attack: [
      ".....OOOOOO.....",
      "....OWWWWWWO....",
      "...OWOYYYYOWO...",
      "...OWOGGGGOWO...",
      "...OWOGGGGOWO...",
      "...OWOOOOOOWO...",
      "....OWSSSSWO..Y.",
      "..OAAWWWWWWSSOYA",
      ".ODAAWAAAWWSDDYY",
      ".ODOOWWWWWWOODAA",
      ".ODOOWSSSSWOO.Y.",
      "..OO.WWWWWW.....",
      ".....WW..WW.....",
      "....OOD..DOO....",
      "................",
      "................",
    ],
  },
};

function renderSpriteGrid(
  rows: string[],
  palette: Record<string, string>,
  accentColor: string,
): React.ReactNode[] {
  const rects: React.ReactNode[] = [];
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === "." || ch === " ") continue;
      const fill = ch === "A" ? accentColor : palette[ch];
      if (!fill) continue;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill} />);
    }
  }
  return rects;
}

/**
 * Multi-frame 16x16 pixel-art game character sprite with 5 actions, speech bubble, and mini HP bar.
 */
export function PixelCharacter({
  character = "knight",
  action = "idle",
  facing = "right",
  size = 64,
  accentColor,
  speech,
  hp,
  maxHp = 100,
  name,
  animated = true,
  className,
  ...rest
}: PixelCharacterProps) {
  const [frame, setFrame] = React.useState(0);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
    return undefined;
  }, []);

  const shouldAnimate = animated && !reducedMotion;

  React.useEffect(() => {
    if (!shouldAnimate) {
      setFrame(0);
      return;
    }
    const intervalMs =
      action === "walk"
        ? 180
        : action === "attack"
          ? 140
          : action === "celebrate"
            ? 200
            : action === "jump"
              ? 220
              : 420;
    const id = window.setInterval(() => {
      setFrame((prev) => (prev + 1) % 4);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [shouldAnimate, action]);

  const spec = SPRITE_SPECS[character] ?? SPRITE_SPECS.knight;
  const resolvedAccent = accentColor ?? spec.defaultAccent;

  const activeRows = React.useMemo(() => {
    if (action === "walk") return frame % 2 === 0 ? spec.walkA : spec.walkB;
    if (action === "attack") return frame % 2 === 0 ? spec.attack : spec.idle;
    if (action === "celebrate") return frame % 2 === 0 ? spec.idle : spec.idleBob;
    if (action === "jump") return spec.walkA;
    return frame % 2 === 0 ? spec.idle : spec.idleBob;
  }, [action, frame, spec]);

  const yOffset =
    action === "jump"
      ? shouldAnimate
        ? -Math.round(size * 0.24)
        : -Math.round(size * 0.16)
      : action === "celebrate" && frame % 2 === 0
        ? -Math.round(size * 0.12)
        : 0;

  const xOffset = action === "attack" && frame % 2 === 0 ? (facing === "right" ? 4 : -4) : 0;

  const shadowScale = action === "jump" ? 0.62 : action === "celebrate" && frame % 2 === 0 ? 0.78 : 1;

  const clampedMaxHp = Math.max(1, maxHp);
  const showHp = typeof hp === "number";
  const hpPct = showHp
    ? Math.max(0, Math.min(100, Math.round((hp / clampedMaxHp) * 100)))
    : 100;
  const hpColor =
    hpPct <= 25
      ? "var(--nb-danger, #dc2626)"
      : hpPct <= 55
        ? "var(--nb-warning, #d97706)"
        : "var(--nb-success, #16a34a)";

  return (
    <div
      data-character={character}
      data-action={action}
      data-facing={facing}
      className={cn(
        "relative inline-flex flex-col items-center select-none",
        className,
      )}
      {...rest}
    >
      {/* Speech bubble */}
      {speech ? (
        <div
          role="status"
          className="relative mb-1.5 max-w-[180px] border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-1 text-center text-[11px] font-bold leading-snug text-[var(--nb-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
        >
          {speech}
          <span
            aria-hidden="true"
            className="absolute -bottom-[6px] left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface)]"
          />
        </div>
      ) : null}

      {/* Nameplate & mini HP bar */}
      {name || showHp ? (
        <div className="mb-1 flex flex-col items-center gap-0.5">
          {name ? (
            <span className="nb-font-display bg-[var(--nb-surface)] px-1.5 text-[10px] font-bold leading-tight text-[var(--nb-fg)] border border-[var(--nb-border)]">
              {name}
            </span>
          ) : null}
          {showHp ? (
            <div
              role="progressbar"
              aria-label={`${name ?? spec.label} HP`}
              aria-valuenow={hp}
              aria-valuemin={0}
              aria-valuemax={clampedMaxHp}
              className="h-2 border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-[1px]"
              style={{ width: Math.max(40, Math.round(size * 0.78)) }}
            >
              <div
                className="h-full transition-all duration-150"
                style={{ width: `${hpPct}%`, backgroundColor: hpColor }}
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Sprite stage */}
      <div
        className="relative flex items-end justify-center"
        style={{ width: size, height: size }}
      >
        {/* Ground shadow */}
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 h-2 -translate-x-1/2 bg-black/35 transition-transform duration-100"
          style={{
            width: Math.round(size * 0.62),
            transform: `translateX(-50%) scaleX(${shadowScale})`,
          }}
        />

        {/* Celebration pixel stars */}
        {action === "celebrate" ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 16 8"
            shapeRendering="crispEdges"
            className="pointer-events-none absolute -top-2 left-0 w-full"
            style={{ height: Math.round(size * 0.35) }}
          >
            <rect
              x={frame % 2 === 0 ? 1 : 2}
              y={frame % 2 === 0 ? 2 : 0}
              width={2}
              height={2}
              fill="#facc15"
            />
            <rect
              x={7}
              y={frame % 2 === 0 ? 0 : 2}
              width={2}
              height={2}
              fill="#fb7185"
            />
            <rect
              x={frame % 2 === 0 ? 13 : 12}
              y={frame % 2 === 0 ? 1 : 3}
              width={2}
              height={2}
              fill="#38bdf8"
            />
          </svg>
        ) : null}

        {/* Attack spark accent */}
        {action === "attack" && frame % 2 === 0 ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 8 8"
            shapeRendering="crispEdges"
            className={cn(
              "pointer-events-none absolute top-1/3",
              facing === "right" ? "-right-2" : "-left-2 -scale-x-100",
            )}
            style={{ width: Math.round(size * 0.3), height: Math.round(size * 0.3) }}
          >
            <rect x={1} y={3} width={6} height={1} fill="#fef08a" />
            <rect x={3} y={1} width={1} height={6} fill="#ffffff" />
            <rect x={5} y={2} width={1} height={1} fill={resolvedAccent} />
            <rect x={5} y={5} width={1} height={1} fill={resolvedAccent} />
          </svg>
        ) : null}

        {/* Main 16x16 pixel SVG */}
        <svg
          role="img"
          aria-label={`${name ?? spec.label} (${action})`}
          viewBox="0 0 16 16"
          width={size}
          height={size}
          shapeRendering="crispEdges"
          className="nb-pixelated relative block transition-transform duration-75"
          style={{
            transform: `translate(${xOffset}px, ${yOffset}px) scaleX(${facing === "left" ? -1 : 1})`,
          }}
        >
          {renderSpriteGrid(activeRows, spec.palette, resolvedAccent)}
        </svg>
      </div>
    </div>
  );
}
