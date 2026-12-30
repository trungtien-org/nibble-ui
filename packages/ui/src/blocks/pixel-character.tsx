/**
 * @registry
 * name="pixel-character"
 * type="block"
 * title="Pixel Character"
 * description="Six original multi-resolution pixel art game characters (8-bit 16x16, 16-bit 24x24, 32-bit 32x32) with colored outlines, multi-tier shading, 5 animated actions, merged-path crisp SVG rendering, speech bubbles, mini HP bars, and accent tinting."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import type { PixelBitDepth } from "../lib/types";

export type { PixelBitDepth };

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
  bitDepth?: PixelBitDepth;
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

interface HdCharacterSpec {
  size: 24 | 32;
  palette: Record<string, string>;
  idle: string[];
  idleBob: Record<number, string>;
  walkA: Record<number, string>;
  walkB: Record<number, string>;
  attack: Record<number, string>;
  jump: Record<number, string>;
}

const HD_CHAR_24: Record<PixelCharacterKind, HdCharacterSpec> = {
  knight: {
    size: 24,
    palette: { O: "#1a1625", o: "#312e45", L: "#f8fafc", S: "#cbd5e1", D: "#64748b", d: "#475569", A: "#e11d48", a: "#9f1239", h: "#fb7185", G: "#facc15", g: "#b45309", W: "#92400e", w: "#451a03", B: "#1e293b", E: "#38bdf8" },
    idle: [
      "........................",
      ".........OOOOO..........",
      ".......OOhhhhhO.........",
      "......OAAAAAAAAO........",
      ".......OaaaGGOO.........",
      "........OOLGGSOO..OO....",
      ".......OSLLLLLSSOOLSO...",
      ".......OSLLLLLSSOOLSO...",
      ".......OSBEBBEBSOOLSO...",
      ".......OSSSSSSSSOOLSO...",
      "....OOO.ODDDDDDO.OLSO...",
      "...OAAAOOGGGGGGO.OLSO...",
      "...OGGGGGGGGGGGSOOLSO...",
      "...OGAAAGLLLSSDDGGGGO...",
      "...OGALAGLLLSSDDOWWO....",
      "..OAGAAAGLLLSSDDOWWO....",
      "..OAGGGGGGGGGGGGOOO.....",
      "..OaaGGGWWWGGWWWO.......",
      "..OaaaaOSSSOOSSSO.......",
      ".OaaaaaOSSSOOSSSO.......",
      "..OOOOOOSSSOOSSSO.......",
      ".......OBDBOOBDBO.......",
      ".......OBBBOOBBBO.......",
      "........OOO..OOO........",
    ],
    idleBob: {
      1: "........................",
      2: ".........OOOOO..........",
      3: ".......OOhhhhhO.........",
      4: "......OAAAAAAAAO........",
      5: ".......OaaaGGOO.........",
      6: "........OOLGGSOO..OO....",
      8: ".......OSLLLLLSSOOLSO...",
      9: ".......OSBEBBEBSOOLSO...",
      10: "....OOOOSSSSSSSSOOLSO...",
      11: "...OAAAOODDDDDDO.OLSO...",
      12: "...OAAAOOGGGGGGO.OLSO...",
      13: "...OGGGGGGGGGGGSOOLSO...",
      14: "...OGAAAGLLLSSDDGGGGO...",
      15: "..OAGALAGLLLSSDDOWWO....",
      16: "..OAGAAAGLLLSSDDOWWO....",
      17: "..OaGGGGGGGGGGGGOOO.....",
      18: "..OaaGGGWWWGGWWWO.......",
    },
    walkA: {
      10: "...OOO..ODDDDDDO.OLSO...",
      11: "..OAAAOOOGGGGGGO.OLSO...",
      12: "..OAGGGGGGGGGGGSOOLSO...",
      13: "..OAGAAAGLLLSSDDGGGGO...",
      14: "..OAGALAGLLLSSDDOWWO....",
      15: ".OAAGAAAGLLLSSDDOWWO....",
      16: ".OAAGGGGGGGGGGGGOOO.....",
      17: ".OaaaGGGWWWGGWWWO.......",
      18: ".OaaaaOSSSOOOLLLO.......",
      19: "OaaaaaOSSSO.OLLLO.......",
      20: ".OOOOOOSSSO.OLLLO.......",
      21: ".....OBBBBO.OBBBBO......",
      22: ".....OBBBBO.OBBBBO......",
      23: "......OOOO...OOOO.......",
    },
    walkB: {
      18: "..OaaaaOLLLOSSSO........",
      19: ".OaaaaaOLLLOSSSO........",
      20: "..OOOOOOLLLOSSSOO.......",
      21: ".......OBBBBOBBBBO......",
      22: ".......OBBBBOBBBBO......",
      23: "........OOOO.OOOO.......",
    },
    attack: {
      5: "........OOLGGSOO........",
      6: ".......OSLLLLLSSO.......",
      7: ".......OSLLLLLSSO.......",
      8: ".......OSBEBBEBSO.......",
      9: ".......OSSSSSSSSO.......",
      10: "....OOO.ODDDDDDO......O.",
      11: "...OAAAOOGGGGGGO.O...OEO",
      12: "...OGGGGGGGGGGGSOGOOOOO.",
      13: "...OGAAAGLLLSSDDWGLLLLLO",
      14: "...OGALAGLLLSSDDWGSSSSO.",
      15: "..OAGAAAGLLLSSDDOGOOOOO.",
      16: "..OAGGGGGGGGGGGGOO...OEO",
      17: "..OaaGGGWWWGGWWWO.....O.",
    },
    jump: {},
  },
  mage: {
    size: 24,
    palette: { O: "#1c1330", A: "#7c3aed", L: "#a78bfa", D: "#4c1d95", d: "#2e1065", G: "#facc15", g: "#b45309", C: "#fde68a", F: "#fed7aa", B: "#1e1b4b", E: "#38bdf8", e: "#e0f2fe", c: "#0284c7", W: "#78350f", w: "#451a03", l: "#b45309" },
    idle: [
      "...........O............",
      "..........OLO...........",
      ".........OAAAO..........",
      "........OLLLLLO.........",
      ".......OAAAAAAAO...O....",
      ".....OOGGGGeGGGGOOOeO...",
      "....OAAAAAAAAAAAAAEEEO..",
      "...ODDDDDDDDDDDDDDcccO..",
      "....OOOOBBBBBBBOOOOGO...",
      ".......OBBBBBBBO..OWO...",
      ".......OBEBBBEBO..OWO...",
      ".......OBBBBBBBO..OWO...",
      ".......OLLGGAADO..OWO...",
      ".......OLLGGAADO..OWO...",
      "......OLLLGEAADDO.OWO...",
      "......OLLLGGAADDO.OWO...",
      ".....OLLLLGGAADDDOOWO...",
      ".....OLLLLGGAADDDOOWO...",
      "....OLLLLLGGAADDDDOWO...",
      "....OLLLLLGGAADDDDOWO...",
      "...OLGGGGGGGGGGGGGDWO...",
      "....OOOwwwOOOwwwOOOWO...",
      "......OwwwO.OwwwO..O....",
      ".......OOO...OOO........",
    ],
    idleBob: {
      0: "........................",
      1: "...........O............",
      2: "..........OLO...........",
      3: ".........OAAAO..........",
      4: "........OLLLLLO.........",
      5: ".......OAAAAAAAO...O....",
      6: ".....OOGGGGeGGGGOOOeO...",
      7: "....OAAAAAAAAAAAAAEEEO..",
      8: "...ODDDDDDDDDDDDDDcccO..",
      9: "....OOOOBBBBBBBOOOOGO...",
      10: ".......OBBBBBBBO..OWO...",
      11: ".......OBEBBBEBO..OWO...",
      12: ".......OBBBBBBBO..OWO...",
      14: "......OLLLGGAADDO.OWO...",
      15: "......OLLLGEAADDO.OWO...",
    },
    walkA: {},
    walkB: {},
    attack: {
      4: ".......OAAAAAAAO........",
      5: ".....OOGGGGeGGGGOOOOOOO.",
      6: "....OAAAAAAAAAAAAAEEEEGO",
      7: "...ODDDDDDDDDDDDDDEeEEO.",
      8: "....OOOOBBBBBBBOOOEEEEO.",
      9: ".......OBBBBBBBO.OEEEEO.",
      10: ".......OBEBBBEBO..OWOO..",
    },
    jump: {},
  },
  robot: {
    size: 24,
    palette: { O: "#111827", L: "#f8fafc", S: "#cbd5e1", D: "#64748b", d: "#334155", K: "#0f172a", k: "#1e293b", A: "#06b6d4", a: "#0e7490", e: "#cffafe", G: "#facc15", g: "#f97316", M: "#22c55e" },
    idle: [
      "...........OO...........",
      "..........OeGO..........",
      "..........ODDO..........",
      "..........ODDO..........",
      "......OOOOOOOOOOOO......",
      ".....OLLLLLLLLLLSSO.....",
      "....OOSKKKKKKKKKKSOO....",
      "...ODDSKeAKKKKeAKSDDO...",
      "...ODDSKAAKKKKAAKSDDO...",
      "....OOSKKKKAAKKKKSOO....",
      ".....ODDDDDDDDDDDDO.....",
      "......OOOOOOOOOOOO......",
      "....OOOLLLLLLLLSSOOO....",
      "...ODDDSSKKKKKKSSDDDO...",
      "...ODDDSSKMeAKKSSDDDO...",
      "...ODDDSSKKAAKKSSDDDO...",
      "...ODDDSSKKKKKKSSDDDO...",
      "....OOODDDDDDDDDDOOO....",
      ".......OSSSOOSSSO.......",
      ".......OSSSOOSSSO.......",
      ".......OSSSOOSSSO.......",
      "......OddddOOddddO......",
      "......OddddOOddddO......",
      ".......OOOO..OOOO.......",
    ],
    idleBob: {
      0: "........................",
      1: "...........OO...........",
      2: "..........OeGO..........",
      4: "..........ODDO..........",
      5: "......OOOOOOOOOOOO......",
      6: ".....OLLLLLLLLLLSSO.....",
      7: "....OOSKKKKKKKKKKSOO....",
      8: "...ODDSKeAKKKKeAKSDDO...",
      9: "...ODDSKAAKKKKAAKSDDO...",
      10: "....OOSKKKKAAKKKKSOO....",
      11: ".....ODDDDDDDDDDDDO.....",
      12: "......OOOOOOOOOOOO......",
      13: "....OOOLLLLLLLLSSOOO....",
      14: "...ODDDSSKKKKKKSSDDDO...",
      15: "...ODDDSSKMeAKKSSDDDO...",
      16: "...ODDDSSKKAAKKSSDDDO...",
      17: "...ODDDSSKKKKKKSSDDDO...",
      18: "....OOODSSSDDSSSDOOO....",
    },
    walkA: {},
    walkB: {},
    attack: {
      1: "..........OeAO..........",
      6: "....OOSKKKKKKKKKKSOOOOO.",
      7: "...ODDSKeGKKKKeGKSGGGGGO",
      8: "...ODDSKGGKKKKGGKSeeeeeO",
      9: "....OOSKKKKGGKKKKSOOOOO.",
    },
    jump: {},
  },
  cat: {
    size: 24,
    palette: { O: "#2b160c", A: "#f97316", L: "#fdba74", D: "#c2410c", d: "#9a3412", C: "#fff7ed", c: "#fed7aa", P: "#f472b6", p: "#be185d", E: "#0f172a", W: "#ffffff", R: "#ef4444", r: "#991b1b", G: "#facc15" },
    idle: [
      "........................",
      "........................",
      ".......OO.....OO........",
      "......OAAO...OAAO.......",
      "......OAPO.O.OAPO.......",
      "......OAAOODOOAAO.......",
      ".......OODAAADAOO.......",
      "......OAAAAAAAAAAO......",
      "......OAWEAAAWEAAO......",
      "......OAEEAAAEEAAO......",
      "....WWOAAACPPCAAAOWW....",
      "......OAACCCCCCAAO......",
      ".......OOAACCAAOO.......",
      ".......ORRRRRRRRO.O.....",
      "........OAAGAAAO.OAO....",
      ".......OAAACCAAAO.OAO...",
      ".......OAACCCCAAO.OAO...",
      ".......OACCCCCCAOOAO....",
      ".......OACCCCCCAOAO.....",
      "........OACCCCAO.O......",
      ".......OCCCOOCCCO.......",
      ".......OCCCOOCCCO.......",
      "........OOO..OOO........",
      "........................",
    ],
    idleBob: {
      2: "........................",
      3: ".......OO.....OO........",
      4: "......OAAO...OAAO.......",
      5: "......OAPO.O.OAPO.......",
      6: "......OAAOODOOAAO.......",
      7: ".......OODAAADAOO.......",
      8: "......OAAAAAAAAAAO......",
      9: "......OAWEAAAWEAAO......",
      10: "......OAEEAAAEEAAO......",
      11: "....WWOAAACPPCAAAOWW....",
      12: "......OAACCCCCCAAO......",
      13: ".......OOAACCAAOO.O.....",
      14: ".......ORRRRRRRROOAO....",
      15: "........OAAGAAAO..OAO...",
      16: ".......OAAACCAAAO.OAO...",
      17: ".......OAACCCCAAOOAO....",
      19: ".......OACCCCCCAOO......",
      20: ".......OCCCCCCCCO.......",
    },
    walkA: {},
    walkB: {},
    attack: {
      11: "......OAACCCCCCAAO..W...",
      12: ".......OOAACCAAOO.O..W..",
      13: ".......ORRRRRRRROOCO....",
      14: "........OAAGAAAO.OACO...",
      15: ".......OAAACCAAAO.OACO..",
    },
    jump: {},
  },
  slime: {
    size: 24,
    palette: { O: "#064e3b", A: "#10b981", L: "#6ee7b7", l: "#a7f3d0", D: "#047857", d: "#065f46", B: "#2dd4bf", W: "#ffffff", E: "#0f172a", P: "#fb7185", p: "#fda4af" },
    idle: [
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "..........OOOO..........",
      ".......OOOLLLLOOO.......",
      "......OLLLLLLLLLLO......",
      ".....OLLWWWLLLLLLLO.....",
      "....OLLWLLLLLLLLLLLO....",
      "....OAAAAAAAAAAAAAAO....",
      "...OAAAAAAAAAAAAlAAAO...",
      "...OAAAAWEAAAAWEAAAAO...",
      "...OAAAAEEAAAAEEAAAAO...",
      "...OAAAPAAAAAAAAPAAAO...",
      "....ODDDDDDDDDDDDDDO....",
      ".....ODDlDDDDDDlDDO.....",
      "......OOODDDDDDOOO......",
      ".........OOOOOO.........",
      "........................",
      "........................",
    ],
    idleBob: {
      8: "........................",
      9: "........................",
      10: ".........OOOOOO.........",
      11: "......OOOLLLLLLOOO......",
      12: ".....OLLLLLLLLLLLLO.....",
      13: "....OLLLWWWLLLLLLLLO....",
      14: "...OLLLWLLLLLLLLLLLLO...",
      15: "..OAAAAAAAAAAAAAlAAAAO..",
      16: "..OAAAAAWEAAAAWEAAAAAO..",
      17: "..OAAAAAEEAAAAEEAAAAAO..",
      18: "...ODDDPDDDDDDDDPDDDO...",
      19: "....ODDDlDDDDDDlDDDO....",
      20: ".....OODDDDDDDDDDOO.....",
      21: ".......OOOOOOOOOO.......",
    },
    walkA: {},
    walkB: {
      8: "........................",
      9: "........................",
      10: ".........OOOOOO.........",
      11: "......OOOLLLLLLOOO......",
      12: ".....OLLLLLLLLLLLLO.....",
      13: "....OLLLWWWLLLLLLLLO....",
      14: "...OLLLWLLLLLLLLLLLLO...",
      15: "..OAAAAAAAAAAAAAlAAAAO..",
      16: "..OAAAAAWEAAAAWEAAAAAO..",
      17: "..OAAAAAEEAAAAEEAAAAAO..",
      18: "...ODDDPDDDDDDDDPDDDO...",
      19: "....ODDDlDDDDDDlDDDO....",
      20: ".....OODDDDDDDDDDOO.....",
      21: ".......OOOOOOOOOO.......",
    },
    attack: {
      12: "....OLLWLLLLLLLLLLLO.WO.",
      13: "....OAAAAAAAAAAAAAAO.OLO",
      14: "...OAAAAAAAAAAAAlAAAOOO.",
      15: "...OAAAAWEAAAAWEAAAAOAO.",
      16: "...OAAAAEEAAAAEEAAAAOO..",
    },
    jump: {},
  },
  astronaut: {
    size: 24,
    palette: { O: "#182235", W: "#f8fafc", L: "#e2e8f0", S: "#94a3b8", D: "#475569", d: "#334155", G: "#f59e0b", g: "#b45309", Y: "#fef08a", y: "#ffffff", A: "#f97316", a: "#c2410c", E: "#38bdf8", M: "#22c55e" },
    idle: [
      "........................",
      "........................",
      "........................",
      ".........OOOOOO.........",
      "........OWWWWWWO........",
      ".......OWWYYYYWWO.......",
      ".......OWWyGGGGWO.......",
      "......OWWGGGGGGGWO......",
      "......OWWGGGGGGGWO......",
      ".......OWWgggggWO.......",
      "........OWWWGGWO........",
      "....OOOOOOOWWOOO........",
      "...OASSAAAAAAAAAOOO.....",
      "...OASSWWWWWWLLLWWWO....",
      "...OASSWWDDDDDLLAAAO....",
      "...OASSWWDAEMDLLWWWO....",
      "...OASSWWDDDDDLLWWWO....",
      "...OSSSWWWWWWLLLODDO....",
      "....OOOOLLLOOLLLODDO....",
      ".......OLLLOOLLLOOO.....",
      ".......OLLLOOLLLO.......",
      "......ODDDDOODDDDO......",
      "......ODDDDOODDDDO......",
      ".......OOOO..OOOO.......",
    ],
    idleBob: {
      3: "........................",
      4: ".........OOOOOO.........",
      5: "........OWWWWWWO........",
      6: ".......OWWYYYYWWO.......",
      7: ".......OWWyGGGGWO.......",
      9: "......OWWGGGGGGGWO......",
      10: ".......OWWgggggWO.......",
      11: "........OWWWGGWO........",
      12: "....OOOOOOOWWOOO........",
      13: "...OASSAAAAAAAAAOOO.....",
      14: "...OASSWWWWWWLLLWWWO....",
      15: "...OASSWWDDDDDLLAAAO....",
      16: "...OASSWWDAEMDLLWWWO....",
      17: "...OASSWWDDDDDLLWWWO....",
      18: "...OSSSWLLLWWLLLODDO....",
      19: "....OOOOLLLOOLLLODDO....",
      20: ".......OLLLOOLLLOOO.....",
    },
    walkA: {},
    walkB: {},
    attack: {
      13: "...OASSWWWWWWLLLWWWOOOO.",
      14: "...OASSWWDDDDDLLAAAYYYYO",
      15: "...OASSWWDAEMDLLWWWOOOAO",
      16: "...OASSWWDDDDDLLWWWO..O.",
    },
    jump: {},
  },
};

const HD_CHAR_32: Record<PixelCharacterKind, HdCharacterSpec> = {
  knight: {
    size: 32,
    palette: { O: "#1a1625", o: "#312e45", L: "#f8fafc", S: "#cbd5e1", D: "#64748b", d: "#475569", A: "#e11d48", a: "#9f1239", h: "#fb7185", G: "#facc15", g: "#b45309", W: "#92400e", w: "#451a03", B: "#1e293b", E: "#38bdf8" },
    idle: [
      "................................",
      "............OOOOO...............",
      "..........OOhhhhhO..............",
      ".........OAhAAAAAAO.............",
      "........OAAAAAAGAO..............",
      ".........OaaaaGGGOO.............",
      "..........OOOLLGgSSOO..O........",
      "..........OLLLLGGLLSSOOLO.......",
      "..........OLLLLLLLLSSOOLLO......",
      "..........OLBBBBBBBBDOOLSO......",
      "..........OSBBEBBBEBDOOLSDO.....",
      "..........OSSdSSSSdSdOOLSDO.....",
      "..........ODDDDDDDDDDOOLSDO.....",
      "......OOOOOOddddddddOOOLSDO.....",
      ".....OaaaaSOGGgGGgGGODOLSDO.....",
      ".....OahSLLSGGGGGGGGDSDLSDO.....",
      ".....OGGGGGGSLLLLSDDDDDLSDO.....",
      ".....OGAhAAGSLLGGSDDDGGGGgO.....",
      "....OaGhLLAGLLLgGSDDDDWWOO......",
      "....OaGALDAGSSSSSSDDDDwWO.......",
      "....OaGAAAAGSSSSSSDDDDOO........",
      "....OagGGGGgGGGGGGGGGdO.........",
      "...OaaaGGGGWWWWGGWWWWdO.........",
      "...OaaaaggDDDSDDDDSDDDO.........",
      "...OaaaaaaaLSDDOOLSDDO..........",
      "...OaaaaaaaLSDDOOLSDDO..........",
      "..OaaaaaaaaLLDDOOLLDDO..........",
      "...OOOOOOOODDDDOODDDDO..........",
      ".........OBLSSBOOBLSSBO.........",
      ".........OBBBBBOOBBBBBO.........",
      "..........OOOOO..OOOOO..........",
      "................................",
    ],
    idleBob: {
      1: "................................",
      2: "............OOOOO...............",
      3: "..........OOhhhhhO..............",
      4: ".........OAhAAAAAAO.............",
      5: "........OAAAAAAGAO..............",
      6: ".........OaaaaGGGOO.............",
      7: "..........OOOLLGgSSOO..O........",
      8: "..........OLLLLGGLLSSOOLO.......",
      9: "..........OLLLLLLLLSSOOLLO......",
      10: "..........OLBBBBBBBBDOOLSO......",
      11: "..........OSBBEBBBEBDOOLSDO.....",
      12: "..........OSSdSSSSdSdOOLSDO.....",
      13: ".......OOOODDDDDDDDDDOOLSDO.....",
      14: "......OaaaaOddddddddOOOLSDO.....",
      15: "......OahaSOGGgGGgGGODOLSDO.....",
      16: "......OaSLLSGGGGGGGGDSDLSDO.....",
      17: ".....OGGGGGGSLLLLSDDDDDLSDO.....",
      18: ".....OGAhAAGSLLGGSDDDGGGGgO.....",
      19: ".....OGhLLAGLLLgGSDDDDWWOO......",
      20: ".....OGALDAGSSSSSSDDDDwWO.......",
      21: "....OAGAAAAGSSSSSSDDDDOO........",
      22: "...OaagGGGGgGGGGGGGGGdO.........",
      23: "...OaaaGGGGWWWWGGWWWWdO.........",
      24: "...OaaaaggDDDSDDDDSDDDO.........",
    },
    walkA: {
      1: "...........OOOOO................",
      2: ".........OOhhhhhO...............",
      3: "........OAhAAAAAAO..............",
      4: ".......OAAAAAAAGO...............",
      5: "........OaaaaaGGGOO.............",
      6: ".........OOOOLLGgSSOO..O........",
      13: ".....OOOO.OOddddddddOOOLSDO.....",
      14: "....OaaaaOSOGGgGGgGGODOLSDO.....",
      15: "....OahaSLLSGGGGGGGGDSDLSDO.....",
      16: "....OaGGGGGGSLLLLSDDDDDLSDO.....",
      17: "....OaGAhAAGSLLGGSDDDGGGGgO.....",
      18: "...OaaGhLLAGLLLgGSDDDDWWOO......",
      19: "...OaaGALDAGSSSSSSDDDDwWO.......",
      20: "...OaaGAAAAGSSSSSSDDDDOO........",
      21: "...OaagGGGGgGGGGGGGGGdO.........",
      22: "..OaaaaGGGGWWWWGGWWWWdO.........",
      23: "..OaaaaaggDDDSDDDDSDDDO.........",
      24: "..OaaaaaaaSSDDOOODLLDO..........",
      25: "..OaaaaaaaSSDDO.ODLLDO..........",
      26: ".OaaaaaaaaSSDDO.ODLLDO..........",
      27: "..OOOOOOOODDDDO.ODDDDO..........",
      28: ".......OBDDBBO..OBSSSBO.........",
      29: ".......OBBBBBO..OBBBBBO.........",
      30: "........OOOOO....OOOOO..........",
    },
    walkB: {
      13: ".......OOOOOddddddddOOOLSDO.....",
      14: "......OaaaSOGGgGGgGGODOLSDO.....",
      15: "......OaSLLSGGGGGGGGDSDLSDO.....",
      18: ".....OGhLLAGLLLgGSDDDDWWOO......",
      19: ".....OGALDAGSSSSSSDDDDwWO.......",
      20: ".....OGAAAAGSSSSSSDDDDOO........",
      21: ".....OgGGGGgGGGGGGGGGdO.........",
      22: "....OaaGGGGWWWWGGWWWWdO.........",
      23: "....OaaaggDDDSDDDDSDDDO.........",
      24: "....OaaaaaaLLDDOSSDDOO..........",
      25: "....OaaaaaaLLDDOSSDDO...........",
      26: "...OaaaaaaaLLDDOSSDDO...........",
      27: "....OOOOOOODDDDODDDDOO..........",
      28: "..........OBSSSBOBDDBBO.........",
      29: "..........OBBBBBOBBBBBO.........",
      30: "...........OOOOO.OOOOO..........",
    },
    attack: {
      1: "...........OOOOO................",
      2: ".........OOhhhhhO...............",
      3: "........OAhAAAAAAO..............",
      4: ".......OAAAAAAAGO...............",
      5: "........OaaaaaGGGOO.............",
      6: ".........OOOOLLGgSSOO...........",
      7: "..........OLLLLGGLLSSO..........",
      8: "..........OLLLLLLLLSSO..........",
      9: "..........OLBBBBBBBBDO..........",
      10: "..........OSBBEBBBEBDO..........",
      11: "..........OSSdSSSSdSdO.....E....",
      12: "..........ODDDDDDDDDDO......L...",
      13: ".....OOOO.OOddddddddOO.......L..",
      14: "....OaaaaOSOGGgGGgGGODOO........",
      15: "....OahaSLLSGGGGGGGGDSGDO.....E.",
      16: "....OGGGGGGSSLLLLSDDDDGDOOOOOOL.",
      17: "....OGAhAAGSSLLGGSDDWWGLLLLLLLO.",
      18: "...OaGhLLAGLLLLgGSDDWWGSSSSSSSSO",
      19: "...OaGALDAGSSSSSSSDDDDGDDDDDDOO.",
      20: "...OaGAAAAGSSSSSSSDDDDGOOOOOO.L.",
      21: "...OagGGGGgGGGGGGGGGGdO......E..",
      22: "..OaaaGGGGdWWWWGGWWWWdO.....L...",
      23: "..OaaaaggaDDDSDDDDSDDDO....E....",
      24: "..OaaaaaaaOLSDDOOLSDDO..........",
      25: "..OaaaaaaaOLSDDOOLSDDO..........",
      26: ".OaaaaaaaaOLLDDOOLLDDO..........",
      27: "..OOOOOOOOODDDDOODDDDO..........",
    },
    jump: {
      13: ".......OOOOOddddddddOOOLSDO.....",
      14: "......OaaaSOGGgGGgGGODOLSDO.....",
      15: "......OaSLLSGGGGGGGGDSDLSDO.....",
      18: ".....OGhLLAGLLLgGSDDDDWWOO......",
      19: ".....OGALDAGSSSSSSDDDDwWO.......",
      20: ".....OGAAAAGSSSSSSDDDDOO........",
      21: ".....OgGGGGgGGGGGGGGGdO.........",
      22: "....OaaGGGGWWWWGGWWWWdO.........",
      23: "....OaaaggDDDSDDDDSDDDO.........",
      24: "....OaaaaSSSSOOOOLLLLO..........",
      25: "....OaaaaSSSSO...OBBBBO.........",
      26: "...OaaaaBBBBO....OBBBBO.........",
      27: "....OOOOBBBBO.....OOOO..........",
      28: "........OOOO....................",
      29: "................................",
      30: "................................",
    },
  },
  mage: {
    size: 32,
    palette: { O: "#1c1330", A: "#7c3aed", L: "#a78bfa", D: "#4c1d95", d: "#2e1065", G: "#facc15", g: "#b45309", C: "#fde68a", F: "#fed7aa", B: "#1e1b4b", E: "#38bdf8", e: "#e0f2fe", c: "#0284c7", W: "#78350f", w: "#451a03", l: "#b45309" },
    idle: [
      "................O...............",
      "...............OAO..............",
      "..............OLLDO.............",
      ".............OLLLLO.............",
      "............OLAAAAAO............",
      "...........OLAAAAGDO.......E....",
      "..........OLAAAAAAADO.G.OO......",
      "........OOAAGAAAAAAAAOOOeeO.....",
      "......OOAAGGGgGGGGgGGAAEeEEOe...",
      ".....OAALLLLLLLLAAAAAAAEEEcO....",
      "....ODDDDDDDDDDDDDDDDDDcEccO....",
      ".....OOOOOOBBBBBBBBBOOOGccGO....",
      "..........OBBBBBBBBBO.OGGGGO....",
      "..........OBEedddEeBO..OWwO.....",
      "..........OBEEdddEEBO..OWwO.....",
      "..........OBdddDdddBO..OWwO.....",
      "........OOOLLLGGDDDOOOOOlwO.....",
      ".......OLLAALLGGDDDDDDDOWwO.....",
      ".......OLLAALAGGADDDDDDOWwO.....",
      ".......OLLAAdAGEADdDDDDOWwO.....",
      ".......OLLAAdAGGAAdGGFFOlwO.....",
      ".......OGGGGdAgGAAdDDDOOWwO.....",
      ".......OFFLAdAGgAAdADDDOWwO.....",
      ".......OLLLAdAGGAAdADDDOWwO.....",
      "......OLLLAAdAGGAAdAADDDlwO.....",
      "......OLLLAAdAGGAAdAADDDWwO.....",
      ".....OLLGgGGGgGGGgGGGgGDWwO.....",
      ".....OLDDDDDDDDDDDDDDDDDWwO.....",
      "......OOOOwwwOOOOwwwOOOOlwO.....",
      ".........OwwwO..OwwwO...OO......",
      "..........OOO....OOO............",
      "................................",
    ],
    idleBob: {
      0: "................................",
      1: "................O...............",
      2: "...............OAO..............",
      3: "..............OLLDO.............",
      4: ".............OLLLLO.............",
      5: "............OLAAAAAO............",
      6: "...........OLAAAAGDO.......E....",
      7: "..........OLAAAAAAADO.G.OO......",
      8: "........OOAAGAAAAAAAAOOOeeO.....",
      9: "......OOAAGGGgGGGGgGGAAEeEEOe...",
      10: ".....OAALLLLLLLLAAAAAAAEEEcO....",
      11: "....ODDDDDDDDDDDDDDDDDDcEccO....",
      12: ".....OOOOOOBBBBBBBBBOOOGccGO....",
      13: "..........OBBBBBBBBBO.OGGGGO....",
      14: "..........OBEedddEeBO..OWwO.....",
      15: "..........OBEEdddEEBO..OWwO.....",
      16: "..........OBdddDdddBO..OlwO.....",
      17: "........OOOLLLGGDDDOOOOOWwO.....",
      18: ".......OLLAALLGGDDDDDDDOWwO.....",
      19: ".......OLLAAdAGGADdDDDDOWwO.....",
      20: ".......OLLAAdAGEADdDDDDOlwO.....",
      21: ".......OLLAAdAGGAAdGGFFOWwO.....",
      22: ".......OGGGGdAgGAAdDDDOOWwO.....",
      23: ".......OFFLAdAGgAAdADDDOWwO.....",
      24: ".......OLLLAdAGGAAdADDDOlwO.....",
      26: "......OLGgGGGgGGGgGGGgGDWwO.....",
    },
    walkA: {
      28: "......OOOwwwOOOOOOwwwwOOlwO.....",
      29: "........OwwwO.....OOOO..OO......",
      30: ".........OOO....................",
    },
    walkB: {
      28: "......OOOOwwwwOOOwwwOOOOlwO.....",
      29: "..........OOOO..OwwwO...OO......",
      30: ".................OOO............",
    },
    attack: {
      5: "...........OLAAAAGDO......G.....",
      6: "..........OLAAAAAAADO........E..",
      7: "........OOAAGAAAAAAAAOG.........",
      8: "......OOAAGGGgGGGGgGGAAOOccc..e.",
      9: ".....OAALLLLLLLLAAAAAAAAcEEEc...",
      10: "....ODDDDDDDDDDDDDDDDDDDceeEc.e.",
      11: ".....OOOOOOBBBBBBBBBOOOOcEEEc...",
      12: "..........OBBBBBBBBBO..OcEEEc.E.",
      13: "..........OBEedddEeBO.OGGccc....",
      15: "..........OBdddDdddBO..OWwG.....",
      28: "......OOOOwwwOOOOwwwOOOOOO......",
      29: ".........OwwwO..OwwwO...........",
    },
    jump: {
      28: "......OOOwwwOOOOOOwwwwOOlwO.....",
      29: "........OwwwO.....OOOO..OO......",
      30: ".........OOO....................",
    },
  },
  robot: {
    size: 32,
    palette: { O: "#111827", L: "#f8fafc", S: "#cbd5e1", D: "#64748b", d: "#334155", K: "#0f172a", k: "#1e293b", A: "#06b6d4", a: "#0e7490", e: "#cffafe", G: "#facc15", g: "#f97316", M: "#22c55e" },
    idle: [
      "...............OO...............",
      "..............OeGO..............",
      ".............OGGGGO.............",
      "..............OGGO..............",
      "..............ODDO..............",
      ".........OOOOOODDOOOOOO.........",
      "........OLLLLLLLLLLLLLLO........",
      ".......OLLLLLLLLLLLSSSDDO.......",
      "......OOSSkkeAKKKKeAKKDDOO......",
      ".....ODDSSkKAAKKKKAAKKDDddO.....",
      ".....OLDSSKKKKKKKKKKKKDDdSO.....",
      ".....ODDSSKKKAKKKKAKKKDDddO.....",
      "......OOSSKKKKAAAAKKKKDDOO......",
      ".......ODDDDDDDDDDDDDDDDO.......",
      "........OOOOOddSSddOOOOO........",
      ".....OOOOSLLLLLLLLLLLLSOOOO.....",
      "....OLLLSLdLLLLLLSSSDdDSSSDO....",
      "....OSSSSSSSKKKKKKKKDDDDDDDO....",
      "....OSSSSSSSKMKeAKgKDDDDDDDO....",
      "....ODDDOSSSKKAAaAKKDDDOdddO....",
      "....ODDDOSSSKGKAAKKKDDDOdddO....",
      "....ODDDOSdSSSSSSSSSDdDOdddO....",
      "....OdOdOddddddddddddddOdOdO....",
      ".....O.O.OSSDDOOOOSSDDO.O.O.....",
      ".........OSSDDO..OSSDDO.........",
      ".........OddddO..OddddO.........",
      ".........OSSDDO..OSSDDO.........",
      ".........OSSDDO..OSSDDO.........",
      "........OLLLLLDOOLLLLLDO........",
      "........OddddddOOddddddO........",
      ".........OOOOOO..OOOOOO.........",
      "................................",
    ],
    idleBob: {
      0: "................................",
      1: "...............OO...............",
      2: "..............OeAO..............",
      3: ".............OAAAAO.............",
      4: "..............OAAO..............",
      5: "..............ODDO..............",
      6: ".........OOOOOODDOOOOOO.........",
      7: "........OLLLLLLLLLLLLLLO........",
      8: ".......OLLLLLLLLLLLSSSDDO.......",
      9: "......OOSSkkeAKKKKeAKKDDOO......",
      10: ".....ODDSSkKAAKKKKAAKKDDddO.....",
      11: ".....OLDSSKKKKKKKKKKKKDDdSO.....",
      12: ".....ODDSSKKKAKKKKAKKKDDddO.....",
      13: "......OOSSKKKKAAAAKKKKDDOO......",
      14: ".......ODDDDDDDDDDDDDDDDO.......",
      15: "........OOOOOddSSddOOOOO........",
      16: ".....OOOOSLLLLLLLLLLLLSOOOO.....",
      17: "....OLLLSLdLLLLLLSSSDdDSSSDO....",
      18: "....OSSSSSSSKKKKKKKKDDDDDDDO....",
      19: "....OSSSSSSSKMKeAKgKDDDDDDDO....",
      20: "....ODDDOSSSKKAAaAKKDDDOdddO....",
      21: "....ODDDOSSSKGKAAKKKDDDOdddO....",
      22: "....ODDDOSdSSSSSSSSSDdDOdddO....",
      23: "....OdOdOddddddddddddddOdOdO....",
      24: ".....O.O.OSSDDOOOOSSDDO.O.O.....",
    },
    walkA: {
      23: ".....O.O.ODDDOOOOOSSSOO.O.O.....",
      24: ".........ODSDO...OSLSO..........",
      25: ".........ODDDO...OSSSO..........",
      26: ".........ODDDO...OSSSO..........",
      27: "........OODDDO...OSSSOOO........",
      28: ".......OdSSSSdO..OdLLLLdO.......",
      29: ".......OddddddO..OddddddO.......",
      30: "........OOOOOO....OOOOOO........",
    },
    walkB: {
      23: ".....O.O.OOSSSOOODDDOOO.O.O.....",
      24: "..........OSLSO.ODSDO...........",
      25: "..........OSSSO.ODDDO...........",
      26: "..........OSSSO.ODDDO...........",
      27: "..........OSSSOOODDDOOO.........",
      28: "..........OdLLLLddSSSSdO........",
      29: "..........OddddddddddddO........",
      30: "...........OOOOOOOOOOOO.........",
    },
    attack: {
      1: "..............OeAO..............",
      2: ".............OAAAAO.............",
      3: "..............OAAO..............",
      8: "......OOSSkkeGKKKKeGKKDDOO....A.",
      9: ".....ODDSSkKGGKKKKGGKKDDGGGGGGG.",
      10: ".....OLDSSKKKKKKKKKKKKDDeeeeeeee",
      11: ".....ODDSSKKKGKKKKGKKKDDAAAAAA..",
      12: "......OOSSKKKKGGGGKKKKDDOO....A.",
    },
    jump: {
      23: ".....O.O.ODDDOOOOOSSSOO.O.O.....",
      24: ".........ODSDO...OSLSO..........",
      25: ".........ODDDO...OSSSO..........",
      26: ".........ODDDO...OSSSO..........",
      27: "........OODDDO...OSSSOOO........",
      28: ".......OdSSSSdO..OdLLLLdO.......",
      29: ".......OddddddO..OddddddO.......",
      30: "........OOOOOO....OOOOOO........",
    },
  },
  cat: {
    size: 32,
    palette: { O: "#2b160c", A: "#f97316", L: "#fdba74", D: "#c2410c", d: "#9a3412", C: "#fff7ed", c: "#fed7aa", P: "#f472b6", p: "#be185d", E: "#0f172a", W: "#ffffff", R: "#ef4444", r: "#991b1b", G: "#facc15" },
    idle: [
      "................................",
      "................................",
      "................................",
      "..........O..........O..........",
      ".........OAO........OAO.........",
      "........OAAAO......OAAAO........",
      "........OAWPAOOOOOOAWPAO........",
      "........OAPPAOADDAOAPPAO........",
      "........OAAAADLDDLDAAAAO........",
      ".........OLLLLLDDLLLAAO.........",
      ".........OLWEELLLLWEEAO.........",
      "........OAAEEELLLLEEEAAO........",
      "........OAAEEcAAAAEEcAAO........",
      ".....WWWOAAAACCPPCCAAAAOWWW.....",
      ".........OPACCCpCCCCAPO.........",
      ".....WWW.OAAACOCOCCAAAO.WWW.....",
      "..........OOAACCCCAAOO..........",
      ".........ORRRRAAAARRRROOOO......",
      "..........OrrrrWGrrrrOODALO.....",
      "..........OAAAAGGARRRO.OOLLO....",
      ".........ODDDAACCARRRDO.OALO....",
      ".........OAAACCCCCRrRAOOOADO....",
      "........ODDDCCCCCCCCDDDDADO.....",
      ".........OAACCCCCCCCAAOADAO.....",
      ".........OAACCCCCCCCAAADOO......",
      "..........OACCCCCCCCAOOO........",
      "..........OAAAACCAAAAO..........",
      "..........OAAAOOOOAAAO..........",
      ".........OCCCCO..OCCCCO.........",
      ".........OcCCCO..OCCCcO.........",
      "..........OOOO....OOOO..........",
      "................................",
    ],
    idleBob: {
      3: "................................",
      4: "..........O..........O..........",
      5: ".........OAO........OAO.........",
      6: "........OAAAO......OAAAO........",
      7: "........OAWPAOOOOOOAWPAO........",
      8: "........OAPPAOADDAOAPPAO........",
      9: "........OAAAADLDDLDAAAAO........",
      10: ".........OLLLLLDDLLLAAO.........",
      11: ".........OLWEELLLLWEEAO.........",
      12: "........OAAEEELLLLEEEAAO........",
      13: "........OAAEEcAAAAEEcAAO........",
      14: ".....WWWOAAAACCPPCCAAAAOWWW.....",
      15: ".........OPACCCpCCCCAPO.........",
      16: ".....WWW.OAAACOCOCCAAAO.WWW.....",
      17: "..........OOAACCCCAAOO..OOO.....",
      18: ".........ORRRRAAAARRRROODALO....",
      19: "..........OrrrrWGrrrrO..OOLLO...",
      20: "..........OAAAAGGARRRO...OALO...",
      21: ".........ODDDAACCARRRDO.OOADO...",
      22: ".........OAAACCCCCRrRAOODADO....",
      23: "........ODDDCCCCCCCCDDDOADAO....",
      24: ".........OAACCCCCCCCAAOADOO.....",
      25: ".........OAACCCCCCCCAAOOO.......",
      26: "..........OACCCCCCCCAO..........",
      27: "..........OAAAACCAAAAO..........",
      28: ".........OCCCCOOOOCCCCO.........",
    },
    walkA: {
      25: ".........OAACCCCCCCCAOOO........",
      26: ".........OAAAAACCAAAAO..........",
      27: ".........OAAAOOOOOAAAO..........",
      28: "........OCCCCO...OCCCCO.........",
      29: "........OCCCCO...OCCCCO.........",
      30: ".........OOOO.....OOOO..........",
    },
    walkB: {
      26: "..........OAAAACCAAAO...........",
      27: "..........OAAAOOOAAAO...........",
      28: "..........OCCCCOOCCCCO..........",
      29: "..........OCCCCOOCCCCO..........",
      30: "...........OOOO..OOOO...........",
    },
    attack: {
      12: "........OAAEEcAAAAEEcAAO.L......",
      13: ".....WWWOAAAACCPPCCAAAAOWWL.....",
      14: ".........OPACCCpCCCCAPO...AL....",
      15: ".....WWW.OAAACOCOCCAAAO.WWWAL...",
      16: "..........OOAACCCCAAOO..P...A...",
      17: ".........ORRRRAAAARRRROOOP...A..",
      18: "..........OrrrrWGrrrrOODALP.....",
      19: "..........OAAAAGGARRRO.OOLLP....",
    },
    jump: {
      25: ".........OAACCCCCCCCAOOO........",
      26: ".........OAAAAACCAAAAO..........",
      27: ".........OAAAOOOOOAAAO..........",
      28: "........OCCCCO...OCCCCO.........",
      29: "........OCCCCO...OCCCCO.........",
      30: ".........OOOO.....OOOO..........",
    },
  },
  slime: {
    size: 32,
    palette: { O: "#064e3b", A: "#10b981", L: "#6ee7b7", l: "#a7f3d0", D: "#047857", d: "#065f46", B: "#2dd4bf", W: "#ffffff", E: "#0f172a", P: "#fb7185", p: "#fda4af" },
    idle: [
      "................................",
      "................................",
      "................................",
      "................................",
      "................................",
      "................................",
      "................................",
      "................................",
      "................................",
      "................................",
      "................................",
      "................................",
      "...........OOOOOOOOOO...........",
      ".........OOLLLLLLLLLLOO.........",
      "........OLLLLLLLLLLLLLLO........",
      ".......OLLLWWWWLLLLLLLLLO.......",
      "......OLLLWlLLLLLLLLLLLLLO......",
      ".....OAAAAAAAAAAAAAAAWAAAAO.....",
      ".....OAAAWAAAAAAAAAAAAlAAAO.....",
      "....OAAAAAAAAAAAAAAAAAAAAAAO....",
      "....OAAAAAAWEAAAAAWEAAAAAAAO....",
      "....OAAAAlAEEAAAAAEEBBBBBAAO....",
      "....OAAAAAAEEAAAAAEEBBBBBAAO....",
      ".....ODDDPPDDDODDODlDPPDDDO.....",
      "......OddddddddOOddddddddO......",
      ".......OdddlAddddddAldddO.......",
      "........OOddddddddddddOO........",
      "..........OOOOOOOOOOOO..........",
      "................................",
      "................................",
      "................................",
      "................................",
    ],
    idleBob: {
      12: "................................",
      13: "................................",
      14: "...........OOOOOOOOOO...........",
      15: ".........OOLLLLLLLLLLOO.........",
      16: ".......OOLLLLLLLLLLLLLLOO.......",
      17: "......OLLLLWWWWLLLLLLLLLLO......",
      18: ".....OLLLLWlLLLLLLLLLLLLLLO.....",
      19: "....OAAAAAAAAAAAAAAAAWAAAAAO....",
      20: "...OAAAAAWAAAAAAAAAAAAlAAAAAO...",
      21: "...OAAAAAAAWEAAAAAWEAAAAAAAAO...",
      22: "...OAAAAAAAEEAAAAAEEAAAAAAAAO...",
      23: "...OAAAAAlAEEAAAAAEEBBBBBBAAO...",
      24: "....ODDDDPPDDDODDODDDPPDDDDO....",
      25: ".....OdddddddddOOddlddddddO.....",
      26: "......OOdddlAddddddAldddOO......",
      27: "........OOOddddddddddOOO........",
      28: "...........OOOOOOOOOO...........",
    },
    walkA: {
      9: "..............OOOO..............",
      10: "...........OOOLLLLOOO...........",
      11: "..........OLLLLLLLLLLO..........",
      12: ".........OLLLLLLLLLLLLO.........",
      13: "........OLLWWWWLLLLLLLLO........",
      14: ".......OLLWlLLLLLLLLLLLLO.......",
      15: "......OLLLLLLLLLLLLLLLLLLO......",
      16: "......OAAWAAAAAAAAAAAWAAAO......",
      17: "......OAAAAAAAAAAAAAAAlAAO......",
      18: ".....OAAAAAAAAAAAAAAAAAAAAO.....",
      19: ".....OAAAAAWEAAAAAWEAAAAAAO.....",
      20: ".....OAAAlAEEAAAAAEEBBBBAAO.....",
      21: ".....OAAAAAEEAAAAAEEBBBBAAO.....",
      22: "......ODDPPDDDODDODlDPPDDO......",
      23: "......ODDDDDDDDOODDDDDDDDO......",
      24: ".......OdddlAddddddAldddO.......",
      25: "........OOddddddddddddOO........",
      26: "..........OOddddddddOO..........",
      27: "............OOOOOOOO............",
    },
    walkB: {
      12: "................................",
      13: "................................",
      14: "...........OOOOOOOOOO...........",
      15: ".........OOLLLLLLLLLLOO.........",
      16: ".......OOLLLLLLLLLLLLLLOO.......",
      17: "......OLLLLWWWWLLLLLLLLLLO......",
      18: ".....OLLLLWlLLLLLLLLLLLLLLO.....",
      19: "....OAAAAAAAAAAAAAAAAWAAAAAO....",
      20: "...OAAAAAWAAAAAAAAAAAAlAAAAAO...",
      21: "...OAAAAAAAWEAAAAAWEAAAAAAAAO...",
      22: "...OAAAAAAAEEAAAAAEEAAAAAAAAO...",
      23: "...OAAAAAlAEEAAAAAEEBBBBBBAAO...",
      24: "....ODDDDPPDDDODDODDDPPDDDDO....",
      25: ".....OdddddddddOOddlddddddO.....",
      26: "......OOdddlAddddddAldddOO......",
      27: "........OOOddddddddddOOO........",
      28: "...........OOOOOOOOOO...........",
    },
    attack: {
      14: "........OLLLLLLLLLLLLLLO....W...",
      15: ".......OLLLWWWWLLLLLLLLLO..L....",
      16: "......OLLLWlLLLLLLLLLLLLLO....l.",
      17: ".....OAAAAAAAAAAAAAAAWAAAAO.A...",
      18: ".....OAAAWAAAAAAAAAAAAlAAAW..B..",
      20: "....OAAAAAAWEAAAAAWEAAAAAAAl....",
    },
    jump: {
      7: "..............OOOO..............",
      8: "............OOLLLLOO............",
      9: "..........OOLLLLLLLLOO..........",
      10: ".........OLLLLLLLLLLLLO.........",
      11: "........OLLWWWWLLLLLLLLO........",
      12: "........OLWlLLLLLLLLLLLO........",
      13: ".......OLLLLLLLLLLLLLLLLO.......",
      14: ".......OAWAAAAAAAAAAAAAAO.......",
      15: "......OAAAAAAAAAAAAAAWAAAO......",
      16: "......OAAAAAAAAAAAAAAAlAAO......",
      17: "......OAAAAWEAAAAAWEAAAAAO......",
      18: "......OAAAAEEAAAAAEEAAAAAO......",
      19: "......OAAlAEEAAAAAEEBBBBAO......",
      20: "......ODDPPDDDODDODDDPPDDO......",
      21: ".......ODDDDDDDOODDlDDDDO.......",
      22: ".......OddddddddddddddddO.......",
      23: "........OddlAddddddAlddO........",
      24: ".........OOddddddddddOO.........",
      25: "...........OOOOOOOOOO...........",
      26: "................................",
      27: "................................",
    },
  },
  astronaut: {
    size: 32,
    palette: { O: "#182235", W: "#f8fafc", L: "#e2e8f0", S: "#94a3b8", D: "#475569", d: "#334155", G: "#f59e0b", g: "#b45309", Y: "#fef08a", y: "#ffffff", A: "#f97316", a: "#c2410c", E: "#38bdf8", M: "#22c55e" },
    idle: [
      "................................",
      "................................",
      "................................",
      "..............OOOO..............",
      "............OOWWWWOO............",
      "...........OWWWWWWWWO...........",
      "..........OWWWWWddWWWO..........",
      ".........OWWWdYYYYYdLWO.........",
      ".........OWWdyYGGGGGdLO.........",
      ".........OWWdYGGGGGgGLO.........",
      ".........OWWdGGGGGgGGLO.........",
      ".........OWWLGggggggdLO.........",
      "..........OWLLdGGGddLLO.........",
      "...........OWLLLLLLLLO..........",
      ".....OOOOOOSSDSSSSDSSO..........",
      "....OAASSSWAAAAAAAAAALOOOO......",
      "....OAASSWWWWWWWWWLLLLWWWWO.....",
      "....OAASSWWWLLLLLLLLLLWWWWO.....",
      "....OAASSAWWLADEDMLLLLAAAAO.....",
      "....OAASSWWWLSSSSSLLLLWWWWO.....",
      "....OAASSWWWLLLLLLLLLLWWWWO.....",
      "....OAASDDWWWWWWWWLLLLODDDO.....",
      "....ODDDDDSSSSSSSSSSSSODDDO.....",
      ".....OYAOOOWWLLOOWWLLO.OOO......",
      "......OO..OWWLLOOWWLLO..........",
      "..........OWWLLOOWWLLO..........",
      "..........OWWLLOOWWLLO..........",
      "..........OLLLLOOLLLLO..........",
      ".........OSSSSSOOSSSSSO.........",
      ".........OdddddOOdddddO.........",
      "..........OOOOO..OOOOO..........",
      "................................",
    ],
    idleBob: {
      3: "................................",
      4: "..............OOOO..............",
      5: "............OOWWWWOO............",
      6: "...........OWWWWWWWWO...........",
      7: "..........OWWWWWddWWWO..........",
      8: ".........OWWWdYYYYYdLWO.........",
      9: ".........OWWdyYGGGGGdLO.........",
      10: ".........OWWdYGGGGGgGLO.........",
      11: ".........OWWdGGGGGgGGLO.........",
      12: ".........OWWLGggggggdLO.........",
      13: "..........OWLLdGGGddLLO.........",
      14: "...........OWLLLLLLLLO..........",
      15: ".....OOOOOOSSDSSSSDSSO..........",
      16: "....OAASSSWAAAAAAAAAALOOOO......",
      17: "....OAASSWWWWWWWWWLLLLWWWWO.....",
      18: "....OAASSWWWLLLLLLLLLLWWWWO.....",
      19: "....OAASSAWWLADEDMLLLLAAAAO.....",
      20: "....OAASSWWWLSSSSSLLLLWWWWO.....",
      21: "....OAASSWWWLLLLLLLLLLWWWWO.....",
      22: "....OAASDDWWWWWWWWLLLLODDDO.....",
      23: "....ODDDDDSSSSSSSSSSSSODDDO.....",
      24: ".....OYAOOOWWLLOOWWLLO.OOO......",
      25: "......OO..OWWLLOOWWLLO..........",
    },
    walkA: {
      23: ".....OYAOOWWLLOOOLWWLO.OOO......",
      24: "......OO.OWWLLO.OLWWLO..........",
      25: ".........OWWLLO.OLWWLO..........",
      26: ".........OWWLLO.OLWWLO..........",
      27: ".........OLLLLO.OLLLLO..........",
      28: "........ODDDDDO.ODDDDDO.........",
      29: "........OdddddO.OdddddO.........",
      30: ".........OOOOO...OOOOO..........",
    },
    walkB: {
      23: ".....OYAOOOWWLLOLWWLOO.OOO......",
      24: "......OO..OWWLLOLWWLO...........",
      25: "..........OWWLLOLWWLO...........",
      26: "..........OWWLLOLWWLO...........",
      27: "..........OLLLLOLLLLOO..........",
      28: "..........ODDDDDODDDDDO.........",
      29: "..........ODDDDDODDDDDO.........",
      30: "...........OOOOO.OOOOO..........",
    },
    attack: {
      16: "....OAASSWWWWWWWWWLLLLWWWWO..y..",
      17: "....OAASSWWWLLLLLLLLLLWWWWYYYYYy",
      18: "....OAASSAWWLADEDMLLLLAAAAAAAAA.",
      19: "....OAASSWWWLSSSSSLLLLWWWWO..E..",
    },
    jump: {
      23: ".....OYAOOWWLLOOOLWWLO.OOO......",
      24: "......OO.OWWLLO.OLWWLO..........",
      25: ".........OWWLLO.OLWWLO..........",
      26: ".........OWWLLO.OLWWLO..........",
      27: ".........OLLLLO.OLLLLO..........",
      28: "........ODDDDDO.ODDDDDO.........",
      29: "........OdddddO.OdddddO.........",
      30: ".........OOOOO...OOOOO..........",
    },
  },
};


interface CompiledCharLayer {
  key: string;
  d: string;
}

function applyRowPatch(base: readonly string[], patch: Record<number, string>): string[] {
  const next = base.slice();
  for (const [k, row] of Object.entries(patch)) {
    const y = Number(k);
    if (y >= 0 && y < next.length) next[y] = row;
  }
  return next;
}

function compileCharRows(rows: readonly string[], palette: Record<string, string>): CompiledCharLayer[] {
  const buckets = new Map<string, string[]>();
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch !== "." && ch !== " " && palette[ch]) {
        let run = 1;
        while (x + run < row.length && row[x + run] === ch) {
          run++;
        }
        const cmd = `M${x} ${y}h${run}v1h-${run}z`;
        const list = buckets.get(ch);
        if (list) list.push(cmd);
        else buckets.set(ch, [cmd]);
        x += run;
      } else {
        x++;
      }
    }
  }
  const layers: CompiledCharLayer[] = [];
  for (const [key, cmds] of buckets.entries()) {
    layers.push({ key, d: cmds.join("") });
  }
  return layers;
}

type FrameKey = "idle" | "idleBob" | "walkA" | "walkB" | "attack" | "jump";

const LAYER_CACHE = new Map<string, CompiledCharLayer[]>();

function getCompiledCharLayers(
  character: PixelCharacterKind,
  bitDepth: PixelBitDepth,
  frameKey: FrameKey,
): { size: 16 | 24 | 32; palette: Record<string, string>; layers: CompiledCharLayer[] } {
  const effectiveDepth = bitDepth === "64bit" ? "32bit" : bitDepth;
  const cacheKey = `${effectiveDepth}:${character}:${frameKey}`;
  if (effectiveDepth === "8bit") {
    const spec = SPRITE_SPECS[character] ?? SPRITE_SPECS.knight;
    let layers = LAYER_CACHE.get(cacheKey);
    if (!layers) {
      const rows =
        frameKey === "idleBob"
          ? spec.idleBob
          : frameKey === "walkA" || frameKey === "jump"
            ? spec.walkA
            : frameKey === "walkB"
              ? spec.walkB
              : frameKey === "attack"
                ? spec.attack
                : spec.idle;
      layers = compileCharRows(rows, spec.palette);
      LAYER_CACHE.set(cacheKey, layers);
    }
    return { size: 16, palette: spec.palette, layers };
  }
  const table = effectiveDepth === "16bit" ? HD_CHAR_24 : HD_CHAR_32;
  const spec = table[character] ?? table.knight;
  let layers = LAYER_CACHE.get(cacheKey);
  if (!layers) {
    const rows = frameKey === "idle" ? spec.idle : applyRowPatch(spec.idle, spec[frameKey]);
    layers = compileCharRows(rows, spec.palette);
    LAYER_CACHE.set(cacheKey, layers);
  }
  return { size: spec.size, palette: spec.palette, layers };
}

/**
 * Multi-resolution pixel-art game character sprite (8-bit 16x16, 16-bit 24x24, 32-bit 32x32)
 * with merged-path SVG rendering, 5 animated actions, speech bubble, and mini HP bar.
 */
export function PixelCharacter({
  character = "knight",
  action = "idle",
  bitDepth = "32bit",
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

  const spec8 = SPRITE_SPECS[character] ?? SPRITE_SPECS.knight;
  const resolvedAccent = accentColor ?? spec8.defaultAccent;

  const frameKey: FrameKey = React.useMemo(() => {
    if (action === "walk") return frame % 2 === 0 ? "walkA" : "walkB";
    if (action === "attack") return frame % 2 === 0 ? "attack" : "idle";
    if (action === "celebrate") return frame % 2 === 0 ? "idle" : "idleBob";
    if (action === "jump") return "jump";
    return frame % 2 === 0 ? "idle" : "idleBob";
  }, [action, frame]);

  const compiled = React.useMemo(
    () => getCompiledCharLayers(character, bitDepth, frameKey),
    [character, bitDepth, frameKey],
  );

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
      data-bit-depth={bitDepth}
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
              aria-label={`${name ?? spec8.label} HP`}
              aria-valuenow={hp}
              aria-valuemin={0}
              aria-valuemax={clampedMaxHp}
              className="h-2 border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-0.5"
              style={{ width: Math.max(40, Math.round(size * 0.78)) }}
            >
              <div
                className="h-full transition-[width,background-color] duration-150 motion-reduce:transition-none"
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

        {/* Main crisp pixel SVG (merged <path> layers by color) */}
        <svg
          role="img"
          aria-label={`${name ?? spec8.label} (${action})`}
          viewBox={`0 0 ${compiled.size} ${compiled.size}`}
          width={size}
          height={size}
          shapeRendering="crispEdges"
          data-bit-depth={bitDepth}
          data-grid-size={compiled.size}
          className="nb-pixelated relative block transition-transform duration-75"
          style={{
            transform: `translate(${xOffset}px, ${yOffset}px) scaleX(${facing === "left" ? -1 : 1})`,
          }}
        >
          {compiled.layers.map((layer) => (
            <path
              key={layer.key}
              fill={layer.key === "A" ? resolvedAccent : compiled.palette[layer.key]}
              d={layer.d}
            />
          ))}
        </svg>
      </div>
    </div>
  );
}
