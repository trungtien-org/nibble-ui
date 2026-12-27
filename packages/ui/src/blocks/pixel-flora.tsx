/**
 * @registry
 * name="pixel-flora"
 * type="block"
 * title="Pixel Flora & Terrarium"
 * description="Reusable library of 25 vibrant multicolor 16x16/24x24 crisp-edge pixel nature & critter sprites (trees, flowers, cottage, campfire, pond, butterfly, bird, bee, firefly, frog, duck) with subtle pixel-stepped living animations plus an interactive PixelTerrarium garden builder."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Types & Constants                                                          */
/* -------------------------------------------------------------------------- */

export const PIXEL_FLORA_NAMES = [
  "pine-tree",
  "oak-tree",
  "sakura-tree",
  "palm-tree",
  "tulip",
  "sunflower",
  "rose",
  "daisy",
  "mushroom",
  "grass-tuft",
  "bush",
  "cloud",
  "sun",
  "moon",
  "campfire",
  "lantern",
  "cottage",
  "pond",
  "rock",
  "butterfly",
  "bird",
  "bee",
  "firefly",
  "frog",
  "duck",
] as const;

export type PixelFloraName = (typeof PIXEL_FLORA_NAMES)[number];

export type PixelFloraCategory =
  | "trees"
  | "flowers"
  | "nature"
  | "critters"
  | "props";

export type PixelFloraAnimation =
  | "sway"
  | "flicker"
  | "float"
  | "flutter"
  | "ripple"
  | "twinkle"
  | "hop"
  | "waddle";

export interface PixelFloraMeta {
  label: string;
  labelVi: string;
  category: PixelFloraCategory;
  gridSize: 16 | 24;
  defaultScale: number;
  animation: PixelFloraAnimation;
}

export const PIXEL_FLORA_META: Record<PixelFloraName, PixelFloraMeta> = {
  "pine-tree": {
    label: "Pine Tree",
    labelVi: "Cây thông",
    category: "trees",
    gridSize: 24,
    defaultScale: 1.55,
    animation: "sway",
  },
  "oak-tree": {
    label: "Oak Tree",
    labelVi: "Cây sồi",
    category: "trees",
    gridSize: 24,
    defaultScale: 1.6,
    animation: "sway",
  },
  "sakura-tree": {
    label: "Sakura Tree",
    labelVi: "Cây anh đào",
    category: "trees",
    gridSize: 24,
    defaultScale: 1.6,
    animation: "sway",
  },
  "palm-tree": {
    label: "Palm Tree",
    labelVi: "Cây dừa",
    category: "trees",
    gridSize: 24,
    defaultScale: 1.55,
    animation: "sway",
  },
  tulip: {
    label: "Tulip",
    labelVi: "Hoa tulip",
    category: "flowers",
    gridSize: 16,
    defaultScale: 0.9,
    animation: "sway",
  },
  sunflower: {
    label: "Sunflower",
    labelVi: "Hoa hướng dương",
    category: "flowers",
    gridSize: 16,
    defaultScale: 1.05,
    animation: "sway",
  },
  rose: {
    label: "Rose",
    labelVi: "Hoa hồng",
    category: "flowers",
    gridSize: 16,
    defaultScale: 0.9,
    animation: "sway",
  },
  daisy: {
    label: "Daisy",
    labelVi: "Hoa cúc",
    category: "flowers",
    gridSize: 16,
    defaultScale: 0.85,
    animation: "sway",
  },
  mushroom: {
    label: "Mushroom",
    labelVi: "Nấm đỏ",
    category: "nature",
    gridSize: 16,
    defaultScale: 0.82,
    animation: "sway",
  },
  "grass-tuft": {
    label: "Grass Tuft",
    labelVi: "Bụi cỏ",
    category: "nature",
    gridSize: 16,
    defaultScale: 0.78,
    animation: "sway",
  },
  bush: {
    label: "Berry Bush",
    labelVi: "Bụi cây dâu",
    category: "nature",
    gridSize: 16,
    defaultScale: 1.08,
    animation: "sway",
  },
  cloud: {
    label: "Cloud",
    labelVi: "Đám mây",
    category: "nature",
    gridSize: 16,
    defaultScale: 1.25,
    animation: "float",
  },
  sun: {
    label: "Sun",
    labelVi: "Mặt trời",
    category: "nature",
    gridSize: 16,
    defaultScale: 1.15,
    animation: "float",
  },
  moon: {
    label: "Moon",
    labelVi: "Mặt trăng",
    category: "nature",
    gridSize: 16,
    defaultScale: 1.15,
    animation: "float",
  },
  campfire: {
    label: "Campfire",
    labelVi: "Lửa trại",
    category: "props",
    gridSize: 16,
    defaultScale: 1.0,
    animation: "flicker",
  },
  lantern: {
    label: "Lantern",
    labelVi: "Đèn lồng",
    category: "props",
    gridSize: 16,
    defaultScale: 0.92,
    animation: "flicker",
  },
  cottage: {
    label: "Cottage",
    labelVi: "Ngôi nhà gỗ",
    category: "props",
    gridSize: 24,
    defaultScale: 1.75,
    animation: "sway",
  },
  pond: {
    label: "Pond",
    labelVi: "Hồ nước",
    category: "props",
    gridSize: 16,
    defaultScale: 1.4,
    animation: "ripple",
  },
  rock: {
    label: "Mossy Rock",
    labelVi: "Đá rêu",
    category: "nature",
    gridSize: 16,
    defaultScale: 0.9,
    animation: "sway",
  },
  butterfly: {
    label: "Butterfly",
    labelVi: "Con bướm",
    category: "critters",
    gridSize: 16,
    defaultScale: 0.85,
    animation: "flutter",
  },
  bird: {
    label: "Bird",
    labelVi: "Chim xanh",
    category: "critters",
    gridSize: 16,
    defaultScale: 0.88,
    animation: "flutter",
  },
  bee: {
    label: "Bee",
    labelVi: "Ong mật",
    category: "critters",
    gridSize: 16,
    defaultScale: 0.72,
    animation: "flutter",
  },
  firefly: {
    label: "Firefly",
    labelVi: "Đom đóm",
    category: "critters",
    gridSize: 16,
    defaultScale: 0.68,
    animation: "twinkle",
  },
  frog: {
    label: "Frog",
    labelVi: "Chú ếch",
    category: "critters",
    gridSize: 16,
    defaultScale: 0.82,
    animation: "hop",
  },
  duck: {
    label: "Duck",
    labelVi: "Chú vịt",
    category: "critters",
    gridSize: 16,
    defaultScale: 0.88,
    animation: "waddle",
  },
};

/* -------------------------------------------------------------------------- */
/* Multicolor Pixel Sprite Definitions & Path Compiler                        */
/* -------------------------------------------------------------------------- */

interface SpriteSpec {
  size: 16 | 24;
  palette: Record<string, string>;
  rows: readonly string[];
}

interface CompiledLayer {
  color: string;
  d: string;
}

interface CompiledSprite {
  size: 16 | 24;
  layers: CompiledLayer[];
}

const RAW_SPRITES: Record<PixelFloraName, SpriteSpec> = {
  "pine-tree": {
    size: 24,
    palette: {
      o: "#132a13",
      d: "#1e4d2b",
      m: "#2d7a47",
      l: "#52b768",
      t: "#5c3a21",
      T: "#855834",
      s: "#16351d",
    },
    rows: [
      "...........oo...........",
      "..........ollo..........",
      "..........omlo..........",
      ".........ommlmo.........",
      ".........odmmmo.........",
      "........oodmmdoo........",
      ".......ollmllmlmo.......",
      ".......odmmmmmmmo.......",
      "......odddmmmmdddo......",
      ".....oooddsmmsddooo.....",
      "....ollmmllmmmllmlmo....",
      "....odmmmmmmmmmmmmmo....",
      "...odddmmmmmmmmmmdddo...",
      "..oooodddsmmmmsdddoooo..",
      "...ollmmllmmmmllmmllo...",
      "..odmmmmmmmmmmmmmmmmmo..",
      ".odddmmmmmmmmmmmmmmdddo.",
      ".odddddssmmmmmmssdddddo.",
      "..ooooooooottooooooooo..",
      "..........otTo..........",
      "..........otTo..........",
      "..........otTo..........",
      ".........ootToo.........",
      ".........oooooo.........",
    ],
  },
  "oak-tree": {
    size: 24,
    palette: {
      o: "#1c2e16",
      d: "#276221",
      m: "#429b38",
      l: "#73c94c",
      h: "#b0e575",
      t: "#5e3820",
      T: "#8d5b34",
      k: "#3f2414",
    },
    rows: [
      "........oooooooo........",
      "......oolhhlhhlloo......",
      ".....olhhlllllllmlo.....",
      "....olhlllmmlmmllmmo....",
      "...olllmmmmmmmmmmmlmo...",
      "..oollmmmmmmmmmmmmmmoo..",
      "..ollllmmlmmmmmmmmmmdo..",
      ".ollmmmmmmmmmmmmlmmmmdo.",
      ".olmmmmmmmmmmmmmmmmmmmo.",
      ".ommmmmddmmmmmmmmmmddmo.",
      ".ommmmdddmmmmmmmmmdddmo.",
      "..omddddmmmmmmmmddddmo..",
      "..ooddddmmmmmmmdddddoo..",
      "...oooddddmmmdmdddooo...",
      ".....ooooddtdddoooo.....",
      "........ootTtooo........",
      "........oktTto..........",
      ".........otTto..........",
      ".........otTto..........",
      ".........otTto..........",
      "........oktTToo.........",
      ".......okttTTtoo........",
      "......oookttttkoo.......",
      "......ooooooooooo.......",
    ],
  },
  "sakura-tree": {
    size: 24,
    palette: {
      o: "#4a1f33",
      p: "#f497b6",
      l: "#ffc2d4",
      h: "#ffe5ec",
      d: "#d96b96",
      t: "#4e342e",
      T: "#795548",
      k: "#37211d",
    },
    rows: [
      "........oooooooo........",
      "......oohhlhhllloo......",
      ".....olhhllllllpplo.....",
      "....olhllppplppplppo....",
      "...olllppppppppppplpo...",
      "..oollppppppppppppppoo..",
      "..ollllpplppppppppppdo..",
      ".ollpppppppppppplppppo..",
      ".olppppppppppppppppppdo.",
      ".opppppddppppppppppddpo.",
      ".oppppdddpppppppppdddpo.",
      "..opddddppppppppddddpo..",
      "..ooddddpppppppdddddoo..",
      "...oooddddpppdppddooo...",
      "..h..ooooddtdddoooo..l..",
      "........ootTtooo........",
      "....l...oktTto.....h....",
      ".........otTto..........",
      ".........otTto..........",
      ".........otTto..........",
      "........oktTToo.........",
      ".......okttTTtoo........",
      "......oookttttkoo.......",
      "..p...ooooooooooo...l...",
    ],
  },
  "palm-tree": {
    size: 24,
    palette: {
      o: "#1f3016",
      d: "#2e7d32",
      m: "#4caf50",
      l: "#9ccc65",
      c: "#6d4c41",
      C: "#a1887f",
      t: "#8d6e63",
      T: "#bc936b",
      s: "#5d4037",
    },
    rows: [
      ".......ooo....ooo.......",
      ".....oolllooooooloo.....",
      "...oollmmlloooolmlmoo...",
      "..olllmmmmmoollmmmmmmo..",
      ".olmmmdoooollmooodmmmmo.",
      ".odmdoo.omllmloo..oodmd.",
      "..oo...ommmmmmmo....oo..",
      "......ommdoocCom........",
      ".....odmo..ocCco.omoo...",
      "....odmo..ooTTtoo.omlo..",
      "....oo...ollTstoo..ommo.",
      ".........odmTTso...odmd.",
      ".........oooTstoo...oo..",
      "..........ooTTso........",
      "...........oTsto........",
      "...........otTso........",
      "..........ooTTso........",
      "..........otTso.........",
      ".........ooTTso.........",
      ".........otTso..........",
      "........ootTso..........",
      "........otTTsoo.........",
      ".......ostTTtsoo........",
      ".......ooooooooo........",
    ],
  },
  tulip: {
    size: 16,
    palette: {
      o: "#3d1222",
      r: "#e63946",
      l: "#ff758f",
      d: "#a4133c",
      g: "#2d6a4f",
      G: "#52b788",
      h: "#95d5b2",
    },
    rows: [
      "................",
      "....oo.oo.oo....",
      "...oloollooro...",
      "...olllrrlroo...",
      "...orrrrrrrro...",
      "...orrrrdddlo...",
      "...odrrrddddo...",
      "....oddddddo....",
      ".....ooGGoo.....",
      "......oGGo..oo..",
      "..oo..oGGo.oGho.",
      ".oGho.oGGo.oGgo.",
      "..oGgoGGGooGgo..",
      "...oGGgGggGgo...",
      "....oooGgoooo...",
      ".......oo.......",
    ],
  },
  sunflower: {
    size: 16,
    palette: {
      o: "#3b2314",
      y: "#ffd60a",
      Y: "#ffea70",
      a: "#f48c06",
      b: "#6f4518",
      B: "#9c6644",
      g: "#2d6a4f",
      G: "#52b788",
    },
    rows: [
      "......oooo......",
      "....ooYYYYoo....",
      "..ooYyaaaayYoo..",
      ".oYyaobbbboaYyo.",
      ".oYaobBBbbboaYo.",
      "oYyaobBbBBboaYyo",
      "oYyaobbbBbbbaYyo",
      ".oYaobBBBBboaYo.",
      ".oYyaobbbboaYyo.",
      "..ooYyaaaayYoo..",
      "....ooYYGGoo....",
      "..oo..oGGo..oo..",
      ".oGGo.oGGo.oGGo.",
      "..ogGoGGgoogg...",
      "...ooogGgooo....",
      "......oooo......",
    ],
  },
  rose: {
    size: 16,
    palette: {
      o: "#380d1a",
      r: "#d90429",
      l: "#ff5c8a",
      d: "#8d0801",
      g: "#1b4332",
      G: "#40916c",
      h: "#74c69d",
    },
    rows: [
      ".....oooooo.....",
      "....olllrrlo....",
      "...olrddddrlo...",
      "...olrdrlrddo...",
      "...ordrrlrrdo...",
      "...orrrrrrrdo...",
      "....oddddddo....",
      "....oGggggGo....",
      ".....ooGgoo.....",
      "..oo...Gg...oo..",
      ".oGho..Gg..oGho.",
      "..oGgo.Gg.oGgo..",
      "...oGgGGgGGgo...",
      ".....ooGgoo.....",
      ".......Gg.......",
      ".......oo.......",
    ],
  },
  daisy: {
    size: 16,
    palette: {
      o: "#334155",
      w: "#ffffff",
      s: "#e2e8f0",
      y: "#facc15",
      Y: "#f59e0b",
      g: "#2d6a4f",
      G: "#52b788",
    },
    rows: [
      "......oooo......",
      ".....owwwwo.....",
      "..oo.owwswo.oo..",
      ".owwwoooooowwwo.",
      ".owwwoyYYyowwwo.",
      "..oooyYyyYyooo..",
      ".owwwoyyyyowwwo.",
      ".owswoooooowswo.",
      "..oo.owswo.oo...",
      ".....oowswo.....",
      "......oGGo......",
      "..oo..oGGo..oo..",
      ".oGGo.oGGo.oGGo.",
      "..ogGoGGgoogg...",
      "...ooogGgooo....",
      "......oooo......",
    ],
  },
  mushroom: {
    size: 16,
    palette: {
      o: "#3b1719",
      r: "#e63946",
      d: "#9b1c26",
      w: "#fffdf7",
      s: "#e8dcc4",
      S: "#c2b294",
    },
    rows: [
      "................",
      ".....oooooo.....",
      "...oorrrrrroo...",
      "..orwwrrrwwrro..",
      ".orrwwrrrrrwwo..",
      ".orrrrrrrrrwwro.",
      "orrrwwrrrrrrrrro",
      "orrrwwrrrrrrdddo",
      "odrrrrrrrrrrdddo",
      ".oooddddddddooo.",
      "...oooswwssoo...",
      "....oswwwwso....",
      "....oswwwwSo....",
      "....oswwwSSo....",
      "....ooSSSSoo....",
      ".....oooooo.....",
    ],
  },
  "grass-tuft": {
    size: 16,
    palette: {
      o: "#132a13",
      d: "#2d6a4f",
      m: "#40916c",
      l: "#74c69d",
      h: "#b7e4c7",
    },
    rows: [
      "................",
      "................",
      "................",
      "................",
      "................",
      ".......oo.......",
      "...oo.olho..oo..",
      "..olhoommo.olho.",
      "..ommoommo.ommo.",
      "..ommoommoommo..",
      "..ooommmmmmmoo..",
      ".olhmmmmmmmmhlo.",
      ".odmmmmmmmmmmmo.",
      "..oddddddddddo..",
      "...oooooooooo...",
      "................",
    ],
  },
  bush: {
    size: 16,
    palette: {
      o: "#132a13",
      d: "#1b4332",
      m: "#2d6a4f",
      l: "#52b788",
      h: "#95d5b2",
      r: "#ef233c",
      R: "#ff758f",
    },
    rows: [
      "................",
      "................",
      "................",
      ".....oooooo.....",
      "...oolhllhloo...",
      "..olllmmmmmllo..",
      ".ollmRrmmmmmllo.",
      ".olmmrrmmllmmlo.",
      "olmmmmmmmmRrmmmo",
      "olmmmmmllmrrdmmo",
      "ommmRrmmmmmmmmmo",
      "odmmrrddmmdddddo",
      "oddddddddddddddo",
      ".oooddddddddooo.",
      "...oooooooooo...",
      "................",
    ],
  },
  cloud: {
    size: 16,
    palette: {
      o: "#64748b",
      w: "#ffffff",
      l: "#f1f5f9",
      s: "#cbd5e1",
    },
    rows: [
      "................",
      "................",
      "................",
      "......oooo......",
      ".....owwwwo.....",
      "....owwwwwwo....",
      "..ooowwwwwwwoo..",
      ".owwwwwwwwwwwwo.",
      "owwwwwwwwwwwwwwo",
      "owwwwwwwwwwwwwlo",
      "olllllllllllllso",
      ".osssssssssssso.",
      "..oooooooooooo..",
      "................",
      "................",
      "................",
    ],
  },
  sun: {
    size: 16,
    palette: {
      o: "#d97706",
      a: "#f59e0b",
      y: "#facc15",
      h: "#fef08a",
    },
    rows: [
      ".......oo.......",
      ".......yy.......",
      "..oo...yy...oo..",
      "...ya.oooo.ay...",
      ".....oyyyyo.....",
      "....oyhhhhyo....",
      "...oyhhhyyyyo...",
      "oo.oyhhhyyyyo.oo",
      "yy.oyyyyyyyyo.yy",
      "...oyyyyayyyo...",
      "....oyaaayyo....",
      ".....oyyyyo.....",
      "...ya.oooo.ay...",
      "..oo...yy...oo..",
      ".......yy.......",
      ".......oo.......",
    ],
  },
  moon: {
    size: 16,
    palette: {
      o: "#78716c",
      y: "#fef08a",
      Y: "#facc15",
      s: "#e2e8f0",
      w: "#ffffff",
    },
    rows: [
      "................",
      "......oooo..w...",
      "....ooyyyyo.w...",
      "...oyyyYyo......",
      "..oyyyyo........",
      "..oyyYo......s..",
      ".oyyYo......sws.",
      ".oyyYo.......s..",
      ".oyyYo..........",
      "..oyyYo.........",
      "..oyyyYoo..oo...",
      "...oyyyyYYyyo...",
      "....ooyyyyyo....",
      "......oooo......",
      "................",
      "................",
    ],
  },
  campfire: {
    size: 16,
    palette: {
      o: "#291810",
      r: "#dc2626",
      a: "#f97316",
      y: "#facc15",
      w: "#fef9c3",
      t: "#6b4423",
      T: "#9c6644",
      s: "#64748b",
      S: "#94a3b8",
    },
    rows: [
      "................",
      ".......y........",
      "........a...a...",
      "......oraa......",
      ".....orayao.....",
      "....orayyyro....",
      "....oraywyro....",
      "....oraywyro....",
      ".....oawwao.....",
      "..o...oooo...o..",
      ".otTo.oSSo.oTto.",
      ".oTTtoossootTTo.",
      "oosSotTTTToSssoo",
      "oSSsotTttTossSSo",
      ".oooosSSsssoooo.",
      ".....oooooo.....",
    ],
  },
  lantern: {
    size: 16,
    palette: {
      o: "#1f2937",
      m: "#4b5563",
      a: "#f59e0b",
      y: "#fde047",
      w: "#fef9c3",
      r: "#b45309",
    },
    rows: [
      ".......oo.......",
      "......o..o......",
      "......oooo......",
      ".....ommmmo.....",
      "...oooooooooo...",
      "....oaaaaaaao...",
      "....oayyyyyao...",
      "....oaywwwyao...",
      "....oaywwwyao...",
      "....oayyyyyao...",
      "....orrrrrrro...",
      "...oooooooooo...",
      "....ommmmmmo....",
      ".....oooooo.....",
      "................",
      "................",
    ],
  },
  cottage: {
    size: 24,
    palette: {
      o: "#2d1a14",
      r: "#c2410c",
      R: "#ea580c",
      d: "#7c2d12",
      w: "#fef3c7",
      W: "#fde68a",
      s: "#d6d3d1",
      t: "#78350f",
      T: "#a16207",
      y: "#fef08a",
      b: "#38bdf8",
      g: "#40916c",
      k: "#9ca3af",
    },
    rows: [
      ".................k......",
      "................kkk.....",
      "................ooo.....",
      "...........oo...oso.....",
      "..........oRRo..oso.....",
      ".........oRRRRo.oso.....",
      "........oRRrrRRooo......",
      ".......oRRrrrrRRRo......",
      "......oRRrrrrrrRRRo.....",
      ".....oRRrrrrrrrrRRRo....",
      "....oRRrrrrrrrrrrRRRo...",
      "...oRRddddddddddddRRRo..",
      "..oooooooooooooooooooo..",
      "....owwwwwwwwwwwwwwwo...",
      "....owwooooowwwwwwwwo...",
      "....owwobyoowwooooowo...",
      "....owwoyyoowwotTTowo...",
      "....owwooooowwotTTowo...",
      "....owwwwwwwwwwotTowo...",
      "....owwwwwwwwwwoTttwo...",
      "....oWWWWWWWWWWotTTwo...",
      "...goWWWWWWWWWWoTTtwoo..",
      "..ggoWWWWWWWWWWoTTtwgg..",
      "..oooooooooooooooooooo..",
    ],
  },
  pond: {
    size: 16,
    palette: {
      o: "#1e3a5f",
      b: "#2563eb",
      m: "#3b82f6",
      l: "#7dd3fc",
      w: "#e0f2fe",
      g: "#40916c",
      G: "#74c69d",
      s: "#d6c7a1",
      p: "#f472b6",
    },
    rows: [
      "................",
      "................",
      "................",
      ".....ssssss.....",
      "...ssboooobss...",
      "..sbmmmmmmmbbs..",
      ".sbmlwmmmGGmmbs.",
      ".sbmwwmmGpGmms..",
      ".sbmmmmmGGGmmbs.",
      ".sbmmmmmlwmmmbs.",
      "..sbmmmmllmmbs..",
      "...ssbbbbbbss...",
      ".....ssssss.....",
      "................",
      "................",
      "................",
    ],
  },
  rock: {
    size: 16,
    palette: {
      o: "#1f2937",
      d: "#4b5563",
      m: "#6b7280",
      l: "#9ca3af",
      h: "#d1d5db",
      g: "#40916c",
      G: "#74c69d",
    },
    rows: [
      "................",
      "................",
      "................",
      "................",
      "......oooo......",
      "....oolhhloo....",
      "...olhllmmmmo...",
      "..olllmmmmmmmo..",
      ".olmmmmmmmmmddo.",
      ".ommmmmmmmmdddo.",
      ".ogmmmmmmmddddo.",
      "oGGgmmmmmdddddoo",
      "oGgdddddddddddo.",
      ".oooooooooooooo.",
      "................",
      "................",
    ],
  },
  butterfly: {
    size: 16,
    palette: {
      o: "#1e1b2e",
      a: "#f97316",
      y: "#fde047",
      c: "#38bdf8",
      w: "#ffffff",
      b: "#334155",
    },
    rows: [
      "................",
      "....o......o....",
      ".....o....o.....",
      ".oooo.o..o.oooo.",
      "oaaaao.oo.oaaaao",
      "oawyyooobooaywao",
      "oayaaaoobooaaayo",
      ".occcaooboaccco.",
      "..oooo.ob.oooo..",
      "..oaaaaooaaoao..",
      "..oayyooooayao..",
      "...oao.oo.oao...",
      "....o......o....",
      "................",
      "................",
      "................",
    ],
  },
  bird: {
    size: 16,
    palette: {
      o: "#1e293b",
      b: "#38bdf8",
      d: "#0284c7",
      l: "#bae6fd",
      w: "#fefce8",
      a: "#f97316",
    },
    rows: [
      "................",
      "................",
      ".......oooo.....",
      "......ollbbo....",
      ".....olbbbobo...",
      ".....obbbbbbboo.",
      "....obbbbbbbaa..",
      ".oo.obdbbbbbo...",
      "oddoodddbbbwo...",
      ".odddddbbwwwo...",
      "..ooobbbwwwwo...",
      "....oobbwwwwo...",
      ".....ooooooo....",
      "......ao..ao....",
      ".....aao.aao....",
      "................",
    ],
  },
  bee: {
    size: 16,
    palette: {
      o: "#1c1917",
      y: "#facc15",
      Y: "#eab308",
      w: "#f0f9ff",
      c: "#bae6fd",
      p: "#fda4af",
    },
    rows: [
      "................",
      ".....ooo..ooo...",
      "....owwwoowwwo..",
      "....owwcwwcwwo..",
      "....owwccwcwwo..",
      ".....oooooooo...",
      "...ooyyooyyooo..",
      "..oyyooyyooyoyo.",
      ".ooyyooyyooyyoyo",
      ".ooYYooYYoopYYo.",
      "..oYYooYYooYYo..",
      "...oooooooooo...",
      ".....o....o.....",
      "................",
      "................",
      "................",
    ],
  },
  firefly: {
    size: 16,
    palette: {
      o: "#1e1b4b",
      b: "#4338ca",
      w: "#e0e7ff",
      g: "#bef264",
      y: "#fef08a",
      h: "#ffffff",
    },
    rows: [
      "................",
      "....o......o....",
      ".....o....o.....",
      "..ooo.oooo.ooo..",
      ".owwwobbbowwwwo.",
      ".owwwwobbwwwwwo.",
      "..oooobbbboooo..",
      "......oooo......",
      ".....oggggo.....",
      "....ogyyyygo....",
      "....ogyhhygo....",
      "....ogyyyygo....",
      ".....oggggo.....",
      "......oooo......",
      "................",
      "................",
    ],
  },
  frog: {
    size: 16,
    palette: {
      o: "#132a13",
      d: "#2d6a4f",
      m: "#40916c",
      l: "#74c69d",
      h: "#b7e4c7",
      w: "#fef9c3",
      p: "#ff8fab",
    },
    rows: [
      "................",
      "................",
      "...ooo....ooo...",
      "..omwmo..omwmo..",
      "..omomo..omomo..",
      "..ollllooolllo..",
      ".olmmmmmmmmmmlo.",
      ".ompmmmhhmmmpmo.",
      ".ommmooddoommm..",
      ".ommmmmwwmmmmmo.",
      "oomdmmwwwwmmdmoo",
      "odmdmwwwwwwmmdmo",
      "oddodmwwwwmoddmo",
      ".oo.ooooddo..oo.",
      "................",
      "................",
    ],
  },
  duck: {
    size: 16,
    palette: {
      o: "#1e293b",
      w: "#ffffff",
      s: "#e2e8f0",
      y: "#fde047",
      a: "#f97316",
      b: "#0ea5e9",
    },
    rows: [
      "................",
      ".......oooo.....",
      "......owwwwo....",
      ".....owwwwooo...",
      ".....owwobwwo...",
      ".....owwwwwwooo.",
      "......owwwwyaao.",
      ".oo...oswwwooo..",
      "owwwoossssswo...",
      "owwwsssssssswo..",
      ".owswwssbbsswo..",
      "..ossssssssswo..",
      "...oooooooooo...",
      ".....ao...ao....",
      "....aao..aao....",
      "................",
    ],
  },
};

function compileSprite(spec: SpriteSpec): CompiledSprite {
  const buckets = new Map<string, string[]>();
  for (let y = 0; y < spec.rows.length; y++) {
    const row = spec.rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch !== "." && spec.palette[ch]) {
        let run = 1;
        while (x + run < row.length && row[x + run] === ch) {
          run++;
        }
        const cmd = `M${x} ${y}h${run}v1h-${run}z`;
        const list = buckets.get(ch);
        if (list) {
          list.push(cmd);
        } else {
          buckets.set(ch, [cmd]);
        }
        x += run;
      } else {
        x++;
      }
    }
  }

  const layers: CompiledLayer[] = [];
  for (const [key, commands] of buckets.entries()) {
    layers.push({
      color: spec.palette[key],
      d: commands.join(""),
    });
  }
  return { size: spec.size, layers };
}

const COMPILED_SPRITES: Record<PixelFloraName, CompiledSprite> = {
  "pine-tree": compileSprite(RAW_SPRITES["pine-tree"]),
  "oak-tree": compileSprite(RAW_SPRITES["oak-tree"]),
  "sakura-tree": compileSprite(RAW_SPRITES["sakura-tree"]),
  "palm-tree": compileSprite(RAW_SPRITES["palm-tree"]),
  tulip: compileSprite(RAW_SPRITES.tulip),
  sunflower: compileSprite(RAW_SPRITES.sunflower),
  rose: compileSprite(RAW_SPRITES.rose),
  daisy: compileSprite(RAW_SPRITES.daisy),
  mushroom: compileSprite(RAW_SPRITES.mushroom),
  "grass-tuft": compileSprite(RAW_SPRITES["grass-tuft"]),
  bush: compileSprite(RAW_SPRITES.bush),
  cloud: compileSprite(RAW_SPRITES.cloud),
  sun: compileSprite(RAW_SPRITES.sun),
  moon: compileSprite(RAW_SPRITES.moon),
  campfire: compileSprite(RAW_SPRITES.campfire),
  lantern: compileSprite(RAW_SPRITES.lantern),
  cottage: compileSprite(RAW_SPRITES.cottage),
  pond: compileSprite(RAW_SPRITES.pond),
  rock: compileSprite(RAW_SPRITES.rock),
  butterfly: compileSprite(RAW_SPRITES.butterfly),
  bird: compileSprite(RAW_SPRITES.bird),
  bee: compileSprite(RAW_SPRITES.bee),
  firefly: compileSprite(RAW_SPRITES.firefly),
  frog: compileSprite(RAW_SPRITES.frog),
  duck: compileSprite(RAW_SPRITES.duck),
};

/* Exported solely for tests verifying sprite grid geometry */
export const PIXEL_FLORA_GRIDS: Readonly<
  Record<PixelFloraName, { size: 16 | 24; rows: readonly string[] }>
> = Object.fromEntries(
  PIXEL_FLORA_NAMES.map((name) => [
    name,
    { size: RAW_SPRITES[name].size, rows: RAW_SPRITES[name].rows },
  ]),
) as Record<PixelFloraName, { size: 16 | 24; rows: readonly string[] }>;

const FLORA_KEYFRAMES = `
@keyframes nb-flora-sway {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(2.5deg); }
  50% { transform: rotate(0deg); }
  75% { transform: rotate(-2deg); }
}
@keyframes nb-flora-flicker {
  0%, 100% { transform: scaleY(1); filter: brightness(1); }
  33% { transform: scaleY(1.08); filter: brightness(1.2); }
  66% { transform: scaleY(0.96); filter: brightness(1.08); }
}
@keyframes nb-flora-float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-4px); }
}
@keyframes nb-flora-flutter {
  0%, 100% { transform: translate(0px, 0px) scaleX(1); }
  25% { transform: translate(2px, -3px) scaleX(0.84); }
  50% { transform: translate(4px, -1px) scaleX(1); }
  75% { transform: translate(2px, -4px) scaleX(0.84); }
}
@keyframes nb-flora-ripple {
  0%, 100% { filter: brightness(1); }
  50% { filter: brightness(1.14); }
}
@keyframes nb-flora-twinkle {
  0%, 100% { opacity: 1; filter: brightness(1.15) drop-shadow(0 0 4px rgba(254, 240, 138, 0.9)); }
  50% { opacity: 0.45; filter: brightness(0.85) drop-shadow(0 0 1px rgba(190, 242, 100, 0.4)); }
}
@keyframes nb-flora-hop {
  0%, 72%, 100% { transform: translateY(0px); }
  82% { transform: translateY(-6px); }
  92% { transform: translateY(0px); }
}
@keyframes nb-flora-waddle {
  0%, 100% { transform: rotate(0deg) translateX(0px); }
  25% { transform: rotate(-4deg) translateX(-2px); }
  50% { transform: rotate(0deg) translateX(0px); }
  75% { transform: rotate(4deg) translateX(2px); }
}
@keyframes nb-flora-fly-patrol-a {
  0% { transform: translate(0px, 0px) scaleX(1); }
  22% { transform: translate(34px, -10px) scaleX(1); }
  45% { transform: translate(62px, -2px) scaleX(1); }
  50% { transform: translate(62px, -2px) scaleX(-1); }
  74% { transform: translate(28px, 6px) scaleX(-1); }
  96% { transform: translate(0px, 0px) scaleX(-1); }
  100% { transform: translate(0px, 0px) scaleX(1); }
}
@keyframes nb-flora-fly-patrol-b {
  0% { transform: translate(0px, 0px) scaleX(-1); }
  25% { transform: translate(-42px, -8px) scaleX(-1); }
  48% { transform: translate(-76px, 4px) scaleX(-1); }
  52% { transform: translate(-76px, 4px) scaleX(1); }
  78% { transform: translate(-32px, -12px) scaleX(1); }
  98% { transform: translate(0px, 0px) scaleX(1); }
  100% { transform: translate(0px, 0px) scaleX(-1); }
}
@keyframes nb-flora-fly-patrol-c {
  0% { transform: translate(0px, 0px); }
  20% { transform: translate(18px, -12px); }
  40% { transform: translate(34px, 4px); }
  60% { transform: translate(12px, 12px); }
  80% { transform: translate(-18px, -4px); }
  100% { transform: translate(0px, 0px); }
}
@keyframes nb-flora-petal-fall {
  0% { transform: translate(0px, 0px); opacity: 0; }
  12% { opacity: 1; }
  50% { transform: translate(10px, 24px); opacity: 0.95; }
  88% { transform: translate(-4px, 48px); opacity: 0.7; }
  100% { transform: translate(4px, 56px); opacity: 0; }
}
@keyframes nb-flora-spark-rise {
  0% { transform: translate(0px, 0px); opacity: 1; }
  50% { transform: translate(4px, -14px); opacity: 0.85; }
  100% { transform: translate(-3px, -28px); opacity: 0; }
}
@keyframes nb-flora-rain {
  0% { transform: translateY(-100%); }
  100% { transform: translateY(100%); }
}
.nb-flora-anim-sway {
  transform-origin: bottom center;
  animation: nb-flora-sway 3.2s steps(4, end) infinite;
}
.nb-flora-anim-flicker {
  transform-origin: bottom center;
  animation: nb-flora-flicker 0.65s steps(3, end) infinite;
}
.nb-flora-anim-float {
  animation: nb-flora-float 3.6s steps(3, end) infinite;
}
.nb-flora-anim-flutter {
  animation: nb-flora-flutter 1.6s steps(4, end) infinite;
}
.nb-flora-anim-ripple {
  animation: nb-flora-ripple 2.2s steps(2, end) infinite;
}
.nb-flora-anim-twinkle {
  animation: nb-flora-twinkle 1.4s steps(3, end) infinite;
}
.nb-flora-anim-hop {
  transform-origin: bottom center;
  animation: nb-flora-hop 2.6s steps(4, end) infinite;
}
.nb-flora-anim-waddle {
  transform-origin: bottom center;
  animation: nb-flora-waddle 2.2s steps(4, end) infinite;
}
.nb-flora-patrol-a {
  animation: nb-flora-fly-patrol-a 7.5s steps(14, end) infinite;
}
.nb-flora-patrol-b {
  animation: nb-flora-fly-patrol-b 9s steps(16, end) infinite;
}
.nb-flora-patrol-c {
  animation: nb-flora-fly-patrol-c 6.2s steps(12, end) infinite;
}
.nb-flora-petal {
  position: absolute;
  width: 3px;
  height: 3px;
  pointer-events: none;
  animation: nb-flora-petal-fall 4.2s steps(10, end) infinite;
}
.nb-flora-spark {
  position: absolute;
  width: 3px;
  height: 3px;
  pointer-events: none;
  animation: nb-flora-spark-rise 1.4s steps(6, end) infinite;
}
.nb-flora-night-glow {
  filter: drop-shadow(0 0 8px rgba(254, 240, 138, 0.92)) drop-shadow(0 0 16px rgba(190, 242, 100, 0.55));
}
.nb-flora-rain-layer {
  background-image: repeating-linear-gradient(
    -72deg,
    transparent 0px,
    transparent 18px,
    rgba(191, 219, 254, 0.58) 18px,
    rgba(191, 219, 254, 0.58) 20px
  );
  -webkit-mask-image: repeating-linear-gradient(
    to bottom,
    #000 0px,
    #000 12px,
    transparent 12px,
    transparent 28px
  );
  mask-image: repeating-linear-gradient(
    to bottom,
    #000 0px,
    #000 12px,
    transparent 12px,
    transparent 28px
  );
  animation: nb-flora-rain 0.65s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .nb-flora-anim-sway,
  .nb-flora-anim-flicker,
  .nb-flora-anim-float,
  .nb-flora-anim-flutter,
  .nb-flora-anim-ripple,
  .nb-flora-anim-twinkle,
  .nb-flora-anim-hop,
  .nb-flora-anim-waddle,
  .nb-flora-patrol-a,
  .nb-flora-patrol-b,
  .nb-flora-patrol-c,
  .nb-flora-petal,
  .nb-flora-spark,
  .nb-flora-rain-layer {
    animation: none;
  }
}
`;

function FloraStyleTag() {
  return <style data-nibble-flora-styles="">{FLORA_KEYFRAMES}</style>;
}

/* -------------------------------------------------------------------------- */
/* PixelFlora Component                                                       */
/* -------------------------------------------------------------------------- */

export interface PixelFloraProps extends React.SVGProps<SVGSVGElement> {
  /** Sprite identifier from PIXEL_FLORA_NAMES. */
  name: PixelFloraName;
  /** Rendered width/height in pixels. Defaults to 32. */
  size?: number;
  /** Enables subtle pixel animation matching the sprite kind. */
  animated?: boolean;
  /** Accessible label for screen readers. Defaults to metadata label. */
  title?: string;
}

/**
 * Crisp multicolor 16x16 / 24x24 pixel art nature & prop illustration.
 */
export function PixelFlora({
  name,
  size = 32,
  animated = false,
  title,
  className,
  style,
  ...props
}: PixelFloraProps) {
  const sprite = COMPILED_SPRITES[name];
  const meta = PIXEL_FLORA_META[name];
  const animClass = animated ? `nb-flora-anim-${meta.animation}` : undefined;

  const isHidden = props["aria-hidden"] === true || props["aria-hidden"] === "true";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${sprite.size} ${sprite.size}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      role={isHidden ? undefined : "img"}
      aria-label={isHidden ? undefined : (title ?? meta.label)}
      data-nibble-flora={name}
      data-grid-size={sprite.size}
      className={cn("inline-block shrink-0", animClass, className)}
      style={{ imageRendering: "pixelated", ...style }}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {sprite.layers.map((layer) => (
        <path key={layer.color} fill={layer.color} d={layer.d} />
      ))}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* PixelTerrarium Interactive Garden Builder                                  */
/* -------------------------------------------------------------------------- */

export interface TerrariumItem {
  id: string;
  flora: PixelFloraName;
  /** Horizontal position in percent (6..94). */
  x: number;
  /** Vertical position inside the lawn in percent (14..94). */
  y: number;
}

export interface PixelTerrariumProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  locale?: "en" | "vi";
  /** Enables living pixel animations (swaying, falling leaves, flying critters, sparks, rain). Defaults to true. */
  animated?: boolean;
  items?: TerrariumItem[];
  defaultItems?: TerrariumItem[];
  onItemsChange?: (items: TerrariumItem[]) => void;
  timeOfDay?: "day" | "night";
  defaultTimeOfDay?: "day" | "night";
  onTimeOfDayChange?: (time: "day" | "night") => void;
  raining?: boolean;
  defaultRaining?: boolean;
  onRainingChange?: (raining: boolean) => void;
  defaultSelectedFlora?: PixelFloraName;
  maxItems?: number;
}

const DEFAULT_GARDEN: TerrariumItem[] = [
  { id: "init-pine-1", flora: "pine-tree", x: 11, y: 36 },
  { id: "init-oak", flora: "oak-tree", x: 24, y: 32 },
  { id: "init-cottage", flora: "cottage", x: 48, y: 38 },
  { id: "init-sakura", flora: "sakura-tree", x: 84, y: 40 },
  { id: "init-pond", flora: "pond", x: 74, y: 74 },
  { id: "init-duck", flora: "duck", x: 72, y: 76 },
  { id: "init-frog", flora: "frog", x: 82, y: 80 },
  { id: "init-campfire", flora: "campfire", x: 30, y: 66 },
  { id: "init-lantern", flora: "lantern", x: 60, y: 54 },
  { id: "init-bush-1", flora: "bush", x: 15, y: 72 },
  { id: "init-rock-1", flora: "rock", x: 90, y: 68 },
  { id: "init-tulip-1", flora: "tulip", x: 39, y: 78 },
  { id: "init-sunflower", flora: "sunflower", x: 56, y: 78 },
  { id: "init-rose", flora: "rose", x: 45, y: 86 },
  { id: "init-daisy", flora: "daisy", x: 22, y: 84 },
  { id: "init-mushroom", flora: "mushroom", x: 9, y: 58 },
  { id: "init-grass", flora: "grass-tuft", x: 64, y: 86 },
  { id: "init-butterfly", flora: "butterfly", x: 36, y: 28 },
  { id: "init-bird", flora: "bird", x: 62, y: 22 },
  { id: "init-bee", flora: "bee", x: 50, y: 62 },
  { id: "init-firefly-1", flora: "firefly", x: 22, y: 52 },
  { id: "init-firefly-2", flora: "firefly", x: 76, y: 48 },
];

const RANDOM_POOL: readonly PixelFloraName[] = [
  "pine-tree",
  "oak-tree",
  "sakura-tree",
  "palm-tree",
  "tulip",
  "sunflower",
  "rose",
  "daisy",
  "mushroom",
  "grass-tuft",
  "bush",
  "campfire",
  "lantern",
  "cottage",
  "pond",
  "rock",
  "butterfly",
  "bird",
  "bee",
  "firefly",
  "frog",
  "duck",
];

function generateRandomGarden(seedCounter: number): TerrariumItem[] {
  const result: TerrariumItem[] = [];
  const baseId = `rnd-${seedCounter}`;
  const anchorSlots: Array<{ flora: PixelFloraName; x: number; y: number }> = [
    { flora: "cottage", x: 22 + Math.floor(Math.random() * 54), y: 32 + Math.floor(Math.random() * 14) },
    { flora: "pond", x: 16 + Math.floor(Math.random() * 68), y: 64 + Math.floor(Math.random() * 20) },
    { flora: "campfire", x: 16 + Math.floor(Math.random() * 68), y: 54 + Math.floor(Math.random() * 26) },
    { flora: "lantern", x: 14 + Math.floor(Math.random() * 72), y: 42 + Math.floor(Math.random() * 26) },
    { flora: "butterfly", x: 15 + Math.floor(Math.random() * 70), y: 20 + Math.floor(Math.random() * 34) },
  ];

  anchorSlots.forEach((slot, idx) => {
    result.push({ id: `${baseId}-a${idx}`, ...slot });
  });

  const extraCount = 10;
  for (let i = 0; i < extraCount; i++) {
    const flora = RANDOM_POOL[Math.floor(Math.random() * RANDOM_POOL.length)];
    const isTree = PIXEL_FLORA_META[flora].category === "trees";
    const x = 8 + Math.floor(Math.random() * 84);
    const y = isTree
      ? 24 + Math.floor(Math.random() * 32)
      : 42 + Math.floor(Math.random() * 46);
    result.push({ id: `${baseId}-e${i}`, flora, x, y });
  }
  return result;
}

const CATEGORY_OPTIONS: ReadonlyArray<{
  key: "all" | PixelFloraCategory;
  en: string;
  vi: string;
}> = [
  { key: "all", en: "All", vi: "Tất cả" },
  { key: "trees", en: "Trees", vi: "Cây" },
  { key: "flowers", en: "Flowers", vi: "Hoa" },
  { key: "nature", en: "Nature", vi: "Thiên nhiên" },
  { key: "critters", en: "Critters", vi: "Sinh vật" },
  { key: "props", en: "Props", vi: "Đồ vật" },
];

const FLYING_FLORA = new Set<PixelFloraName>([
  "butterfly",
  "bird",
  "bee",
  "firefly",
]);

const TREE_LEAF_COLORS: Partial<Record<PixelFloraName, readonly string[]>> = {
  "sakura-tree": ["#ffc2d4", "#f497b6"],
  "oak-tree": ["#73c94c", "#429b38"],
  "pine-tree": ["#52b768", "#2d7a47"],
  "palm-tree": ["#9ccc65", "#4caf50"],
};

function hashSeed(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

const SHORT_LABELS: Record<PixelFloraName, { en: string; vi: string }> = {
  "pine-tree": { en: "Pine", vi: "Thông" },
  "oak-tree": { en: "Oak", vi: "Sồi" },
  "sakura-tree": { en: "Sakura", vi: "Anh đào" },
  "palm-tree": { en: "Palm", vi: "Dừa" },
  tulip: { en: "Tulip", vi: "Tulip" },
  sunflower: { en: "Sunflower", vi: "Hướng dương" },
  rose: { en: "Rose", vi: "Hồng" },
  daisy: { en: "Daisy", vi: "Cúc" },
  mushroom: { en: "Mushroom", vi: "Nấm đỏ" },
  "grass-tuft": { en: "Grass", vi: "Bụi cỏ" },
  bush: { en: "Bush", vi: "Bụi dâu" },
  cloud: { en: "Cloud", vi: "Mây" },
  sun: { en: "Sun", vi: "Mặt trời" },
  moon: { en: "Moon", vi: "Mặt trăng" },
  campfire: { en: "Campfire", vi: "Lửa trại" },
  lantern: { en: "Lantern", vi: "Đèn lồng" },
  cottage: { en: "Cottage", vi: "Nhà gỗ" },
  pond: { en: "Pond", vi: "Hồ nước" },
  rock: { en: "Rock", vi: "Đá rêu" },
  butterfly: { en: "Butterfly", vi: "Bướm" },
  bird: { en: "Bird", vi: "Chim xanh" },
  bee: { en: "Bee", vi: "Ong mật" },
  firefly: { en: "Firefly", vi: "Đom đóm" },
  frog: { en: "Frog", vi: "Chú ếch" },
  duck: { en: "Duck", vi: "Chú vịt" },
};

const TEXT = {
  en: {
    defaultTitle: "Pixel Terrarium",
    day: "Day",
    night: "Night",
    rain: "Rain",
    randomize: "Randomize",
    clear: "Clear",
    eraser: "Erase",
    items: "items",
    hint: "Click anywhere on the grass to plant",
    eraseHint: "Click any planted item to remove it",
    empty: "Empty meadow — pick a sprite below and click to plant!",
    stageLabel: "Interactive pixel garden lawn",
  },
  vi: {
    defaultTitle: "Hồ Cạn Pixel",
    day: "Ngày",
    night: "Đêm",
    rain: "Mưa",
    randomize: "Ngẫu nhiên",
    clear: "Xóa hết",
    eraser: "Nhổ bỏ",
    items: "vật phẩm",
    hint: "Bấm vào bãi cỏ để trồng cây & hoa",
    eraseHint: "Bấm vào vật phẩm đã trồng để gỡ bỏ",
    empty: "Bãi cỏ trống — chọn hoa lá bên dưới rồi bấm để trồng!",
    stageLabel: "Bãi cỏ khu vườn pixel tương tác",
  },
} as const;

const NIGHT_STARS: ReadonlyArray<{ x: number; y: number; size: number }> = [
  { x: 9, y: 18, size: 2 },
  { x: 22, y: 42, size: 2 },
  { x: 35, y: 20, size: 3 },
  { x: 47, y: 54, size: 2 },
  { x: 61, y: 24, size: 2 },
  { x: 73, y: 46, size: 3 },
  { x: 86, y: 22, size: 2 },
  { x: 93, y: 58, size: 2 },
];

/**
 * Interactive pixel garden / terrarium builder where users pick flora sprites
 * and click directly on the meadow to plant, toggle day/night & rain,
 * randomize a curated garden, or clear the lawn.
 */
export function PixelTerrarium({
  title,
  locale = "en",
  animated = true,
  items: controlledItems,
  defaultItems = DEFAULT_GARDEN,
  onItemsChange,
  timeOfDay: controlledTime,
  defaultTimeOfDay = "day",
  onTimeOfDayChange,
  raining: controlledRaining,
  defaultRaining = false,
  onRainingChange,
  defaultSelectedFlora = "tulip",
  maxItems = 60,
  className,
  ...rest
}: PixelTerrariumProps) {
  const { playSound } = usePixelSound();
  const copy = TEXT[locale];

  const [internalItems, setInternalItems] =
    React.useState<TerrariumItem[]>(defaultItems);
  const [internalTime, setInternalTime] = React.useState<"day" | "night">(
    defaultTimeOfDay,
  );
  const [internalRaining, setInternalRaining] =
    React.useState<boolean>(defaultRaining);
  const [selectedFlora, setSelectedFlora] =
    React.useState<PixelFloraName>(defaultSelectedFlora);
  const [eraseMode, setEraseMode] = React.useState<boolean>(false);
  const [category, setCategory] = React.useState<"all" | PixelFloraCategory>(
    "all",
  );
  const nextIdRef = React.useRef<number>(1);
  const seedRef = React.useRef<number>(1);

  const items = controlledItems ?? internalItems;
  const timeOfDay = controlledTime ?? internalTime;
  const raining = controlledRaining ?? internalRaining;
  const isNight = timeOfDay === "night";

  const commitItems = React.useCallback(
    (next: TerrariumItem[]) => {
      if (controlledItems === undefined) {
        setInternalItems(next);
      }
      onItemsChange?.(next);
    },
    [controlledItems, onItemsChange],
  );

  const toggleTime = () => {
    const next = isNight ? "day" : "night";
    if (controlledTime === undefined) {
      setInternalTime(next);
    }
    onTimeOfDayChange?.(next);
    playSound("toggle");
  };

  const toggleRain = () => {
    const next = !raining;
    if (controlledRaining === undefined) {
      setInternalRaining(next);
    }
    onRainingChange?.(next);
    playSound("toggle");
  };

  const handleRandomize = () => {
    seedRef.current += 1;
    commitItems(generateRandomGarden(seedRef.current));
    setEraseMode(false);
    playSound("levelup");
  };

  const handleClear = () => {
    commitItems([]);
    playSound("close");
  };

  const handleLawnClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (eraseMode) return;
    if (items.length >= maxItems) {
      playSound("error");
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const rawX = rect.width > 0 ? ((event.clientX - rect.left) / rect.width) * 100 : 50;
    const rawY = rect.height > 0 ? ((event.clientY - rect.top) / rect.height) * 100 : 50;
    const x = Math.max(6, Math.min(94, Math.round(rawX)));
    const y = Math.max(14, Math.min(92, Math.round(rawY)));

    const newItem: TerrariumItem = {
      id: `flora-${Date.now()}-${nextIdRef.current++}`,
      flora: selectedFlora,
      x,
      y,
    };
    commitItems([...items, newItem]);
    playSound("confirm");
  };

  const handleRemoveItem = (
    event: React.MouseEvent<HTMLButtonElement>,
    id: string,
  ) => {
    if (!eraseMode && !event.shiftKey) return;
    event.stopPropagation();
    commitItems(items.filter((item) => item.id !== id));
    playSound("click");
  };

  const filteredFlora = React.useMemo(() => {
    if (category === "all") return PIXEL_FLORA_NAMES;
    return PIXEL_FLORA_NAMES.filter(
      (name) => PIXEL_FLORA_META[name].category === category,
    );
  }, [category]);

  const sortedItems = React.useMemo(
    () => [...items].sort((a, b) => a.y - b.y),
    [items],
  );

  return (
    <div
      data-nibble-block="pixel-terrarium"
      data-time-of-day={timeOfDay}
      data-raining={raining ? "true" : "false"}
      className={cn(
        "nb-frame w-full max-w-full overflow-hidden bg-[var(--nb-surface)] text-[var(--nb-fg)]",
        className,
      )}
      {...rest}
    >
      <FloraStyleTag />

      {/* Titlebar & Controls */}
      <div className="nb-titlebar flex-wrap gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <PixelFlora name="tulip" size={18} aria-hidden="true" />
          <span className="truncate text-sm font-bold">
            {title ?? copy.defaultTitle}
          </span>
          <span
            data-testid="terrarium-count"
            className="nb-font-mono border border-current/45 px-1.5 py-0.5 text-[10px] leading-none"
          >
            {items.length} {copy.items}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTime}
            aria-pressed={isNight}
            className="nb-btn nb-font-display inline-flex items-center gap-1 border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-1 text-[11px] font-bold text-[var(--nb-fg)]"
          >
            <PixelFlora
              name={isNight ? "moon" : "sun"}
              size={14}
              aria-hidden="true"
            />
            {isNight ? copy.night : copy.day}
          </button>
          <button
            type="button"
            onClick={toggleRain}
            aria-pressed={raining}
            className={cn(
              "nb-btn nb-font-display inline-flex items-center gap-1 border-2 border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
              raining
                ? "bg-[var(--nb-info)] text-white"
                : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
            )}
          >
            <PixelFlora name="cloud" size={14} aria-hidden="true" />
            {copy.rain}
          </button>
          <button
            type="button"
            onClick={handleRandomize}
            className="nb-btn nb-font-display inline-flex items-center gap-1 border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-1 text-[11px] font-bold text-[var(--nb-fg)]"
          >
            {copy.randomize}
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="nb-btn nb-font-display inline-flex items-center gap-1 border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-1 text-[11px] font-bold text-[var(--nb-danger)]"
          >
            {copy.clear}
          </button>
        </div>
      </div>

      {/* Interactive Sky + Lawn Scene */}
      <div className="relative overflow-hidden border-b-2 border-[var(--nb-border)]">
        {/* Sky Band */}
        <div
          aria-hidden="true"
          className="relative h-24 w-full transition-colors duration-300 sm:h-28"
          style={{
            background: isNight
              ? raining
                ? "linear-gradient(180deg, #0b1224 0%, #16233d 100%)"
                : "linear-gradient(180deg, #0f172a 0%, #1e293b 100%)"
              : raining
                ? "linear-gradient(180deg, #64748b 0%, #94a3b8 100%)"
                : "linear-gradient(180deg, #60a5fa 0%, #bae6fd 100%)",
          }}
        >
          {isNight
            ? NIGHT_STARS.map((star, idx) => (
                <span
                  key={idx}
                  className="absolute bg-[#fef9c3]"
                  style={{
                    left: `${star.x}%`,
                    top: `${star.y}%`,
                    width: star.size,
                    height: star.size,
                  }}
                />
              ))
            : null}

          <div className="absolute left-6 top-3">
            <PixelFlora
              name={isNight ? "moon" : "sun"}
              size={34}
              animated={animated}
              aria-hidden="true"
            />
          </div>
          <div className="absolute left-[32%] top-6 opacity-90">
            <PixelFlora
              name="cloud"
              size={38}
              animated={animated}
              aria-hidden="true"
            />
          </div>
          <div className="absolute right-[14%] top-4 opacity-85">
            <PixelFlora
              name="cloud"
              size={44}
              animated={animated}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Grass Meadow Lawn */}
        <div
          role="application"
          aria-label={copy.stageLabel}
          data-testid="terrarium-lawn"
          onClick={handleLawnClick}
          className={cn(
            "relative min-h-[15rem] w-full select-none overflow-hidden sm:min-h-[17rem]",
            eraseMode ? "cursor-not-allowed" : "cursor-crosshair",
          )}
          style={{
            backgroundColor: isNight ? "#1b4332" : "#52b768",
            backgroundImage: isNight
              ? "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(180deg, #1b4332 0%, #132a13 100%)"
              : "linear-gradient(to right, rgba(19,42,19,0.10) 1px, transparent 1px), linear-gradient(to bottom, rgba(19,42,19,0.10) 1px, transparent 1px), linear-gradient(180deg, #65c466 0%, #3b9c4f 100%)",
            backgroundSize: "24px 24px, 24px 24px, 100% 100%",
          }}
        >
          {/* Horizon pixel grass trim */}
          <div
            aria-hidden="true"
            className="pointer-events-none h-2 w-full"
            style={{
              background: isNight
                ? "repeating-linear-gradient(90deg, #2d6a4f 0px, #2d6a4f 12px, #1e4d2b 12px, #1e4d2b 24px)"
                : "repeating-linear-gradient(90deg, #86efac 0px, #86efac 12px, #4ade80 12px, #4ade80 24px)",
            }}
          />

          {sortedItems.length === 0 ? (
            <div className="pointer-events-none flex h-full min-h-[13rem] items-center justify-center p-4 text-center">
              <span className="nb-frame bg-[var(--nb-surface)]/95 px-3 py-2 text-xs text-[var(--nb-fg)]">
                {copy.empty}
              </span>
            </div>
          ) : (
            sortedItems.map((item) => {
              const meta = PIXEL_FLORA_META[item.flora];
              const pxSize = Math.round(32 * meta.defaultScale);
              const seed = hashSeed(item.id);
              const delay = -((seed % 40) / 10);
              const isFlying = FLYING_FLORA.has(item.flora);
              const leafColors = TREE_LEAF_COLORS[item.flora];
              const patrolClass =
                animated && isFlying
                  ? item.flora === "bird"
                    ? "nb-flora-patrol-a"
                    : item.flora === "butterfly"
                      ? "nb-flora-patrol-b"
                      : "nb-flora-patrol-c"
                  : undefined;

              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid="terrarium-item"
                  data-flora={item.flora}
                  title={locale === "vi" ? meta.labelVi : meta.label}
                  onClick={(event) => handleRemoveItem(event, item.id)}
                  className={cn(
                    "absolute -translate-x-1/2 -translate-y-full border-0 bg-transparent p-0 outline-none",
                    eraseMode
                      ? "cursor-pointer hover:brightness-125 hover:outline hover:outline-2 hover:outline-[var(--nb-danger)]"
                      : "cursor-crosshair",
                    patrolClass,
                    isNight &&
                      item.flora === "firefly" &&
                      "nb-flora-night-glow",
                  )}
                  style={{
                    left: `${item.x}%`,
                    top: `${item.y}%`,
                    zIndex: isFlying
                      ? 95
                      : item.flora === "pond"
                        ? Math.max(1, Math.round(item.y) - 20)
                        : Math.round(item.y),
                    animationDelay: animated && isFlying ? `${delay}s` : undefined,
                  }}
                >
                  <PixelFlora
                    name={item.flora}
                    size={pxSize}
                    animated={animated}
                    style={{
                      animationDelay: animated ? `${delay}s` : undefined,
                    }}
                    aria-hidden="true"
                  />

                  {animated && leafColors ? (
                    <>
                      <span
                        aria-hidden="true"
                        data-testid="terrarium-petal"
                        className="nb-flora-petal"
                        style={{
                          left: "30%",
                          top: "28%",
                          backgroundColor: leafColors[0],
                          animationDelay: `${delay}s`,
                        }}
                      />
                      <span
                        aria-hidden="true"
                        data-testid="terrarium-petal"
                        className="nb-flora-petal"
                        style={{
                          left: "66%",
                          top: "38%",
                          backgroundColor: leafColors[1],
                          animationDelay: `${delay - 1.9}s`,
                        }}
                      />
                    </>
                  ) : null}

                  {animated && item.flora === "campfire" ? (
                    <>
                      <span
                        aria-hidden="true"
                        data-testid="terrarium-spark"
                        className="nb-flora-spark"
                        style={{
                          left: "45%",
                          top: "14%",
                          backgroundColor: "#fef08a",
                          animationDelay: `${delay}s`,
                        }}
                      />
                      <span
                        aria-hidden="true"
                        data-testid="terrarium-spark"
                        className="nb-flora-spark"
                        style={{
                          left: "56%",
                          top: "18%",
                          backgroundColor: "#f97316",
                          animationDelay: `${delay - 0.7}s`,
                        }}
                      />
                    </>
                  ) : null}
                </button>
              );
            })
          )}
        </div>

        {/* Rain Overlay */}
        {raining ? (
          <div
            aria-hidden="true"
            data-testid="terrarium-rain"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div
              className={cn(
                "nb-flora-rain-layer h-[200%] w-full opacity-75",
                !animated && "[animation:none]",
              )}
            />
          </div>
        ) : null}
      </div>

      {/* Flora Picker Palette */}
      <div className="space-y-2.5 bg-[var(--nb-surface)] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            {CATEGORY_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  setCategory(opt.key);
                  playSound("blip");
                }}
                aria-pressed={category === opt.key}
                className={cn(
                  "nb-font-display cursor-pointer border-2 border-[var(--nb-border)] px-2 py-0.5 text-[11px] font-bold",
                  category === opt.key
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                )}
              >
                {locale === "vi" ? opt.vi : opt.en}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-[11px] text-[var(--nb-muted)] sm:inline">
              {eraseMode ? copy.eraseHint : copy.hint}
            </span>
            <button
              type="button"
              onClick={() => {
                setEraseMode((prev) => !prev);
                playSound("toggle");
              }}
              aria-pressed={eraseMode}
              className={cn(
                "nb-btn nb-font-display border-2 border-[var(--nb-border)] px-2 py-0.5 text-[11px] font-bold",
                eraseMode
                  ? "bg-[var(--nb-danger)] text-[var(--nb-bg)]"
                  : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
              )}
            >
              {copy.eraser}
            </button>
          </div>
        </div>

        <div
          role="group"
          aria-label={locale === "vi" ? "Bộ chọn cây và hoa" : "Flora palette"}
          data-testid="terrarium-palette"
          className="grid grid-cols-5 gap-1.5 sm:grid-cols-[repeat(auto-fill,minmax(78px,1fr))]"
        >
          {filteredFlora.map((name) => {
            const meta = PIXEL_FLORA_META[name];
            const isSelected = !eraseMode && selectedFlora === name;
            return (
              <button
                key={name}
                type="button"
                title={locale === "vi" ? meta.labelVi : meta.label}
                aria-label={locale === "vi" ? meta.labelVi : meta.label}
                aria-pressed={isSelected}
                onClick={() => {
                  setSelectedFlora(name);
                  setEraseMode(false);
                  playSound("blip");
                }}
                className={cn(
                  "nb-interactive flex flex-col items-center justify-center gap-0.5 border-2 px-1 py-1.5 text-center",
                  isSelected
                    ? "border-[var(--nb-accent)] bg-[var(--nb-surface-alt)] shadow-[inset_0_0_0_1px_var(--nb-accent)]"
                    : "border-[var(--nb-border)]/45 bg-[var(--nb-bg)] hover:border-[var(--nb-border)]",
                )}
              >
                <PixelFlora name={name} size={26} aria-hidden="true" />
                <span className="w-full truncate text-[9px] leading-tight text-[var(--nb-muted)]">
                  {locale === "vi" ? SHORT_LABELS[name].vi : SHORT_LABELS[name].en}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
