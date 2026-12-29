export type NibbleTheme = "8bit" | "gameboy" | "rpg" | "win98" | "neo";
export type NibbleMode = "light" | "dark";
export type NibbleDensity = "micro" | "crisp" | "classic" | "chunky";
export type NibbleCursor = "native" | "pixel";
export type PixelBitDepth = "8bit" | "16bit" | "32bit" | "64bit";
export type NibbleSoundKind =
  | "click"
  | "confirm"
  | "toggle"
  | "error"
  | "blip"
  | "hover"
  | "open"
  | "close"
  | "window-open"
  | "window-close"
  | "success"
  | "levelup"
  | "equip";

export const NIBBLE_SOUND_KINDS: readonly NibbleSoundKind[] = [
  "click",
  "confirm",
  "toggle",
  "error",
  "blip",
  "hover",
  "open",
  "close",
  "window-open",
  "window-close",
  "success",
  "levelup",
  "equip",
];

export const NIBBLE_THEMES: readonly NibbleTheme[] = [
  "8bit",
  "gameboy",
  "rpg",
  "win98",
  "neo",
];

export const NIBBLE_MODES: readonly NibbleMode[] = ["light", "dark"];

export const NIBBLE_DENSITIES: readonly NibbleDensity[] = [
  "micro",
  "crisp",
  "classic",
  "chunky",
];

export const NIBBLE_CURSORS: readonly NibbleCursor[] = ["native", "pixel"];

export const NIBBLE_BIT_DEPTHS: readonly PixelBitDepth[] = [
  "8bit",
  "16bit",
  "32bit",
  "64bit",
] as const;

export interface ChiptuneNote {
  freq: number;
  beat: number;
  dur: number;
  wave?: OscillatorType;
  gain?: number;
}

export interface ChiptuneTrack {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  durationSec: number;
  notes: ChiptuneNote[];
}

export interface ChiptunePlayerState {
  trackIndex: number;
  track: ChiptuneTrack;
  playing: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  levels: number[];
}

export interface ChiptunePlayerOptions {
  tracks?: ChiptuneTrack[];
  initialTrackIndex?: number;
  volume?: number;
  loop?: boolean;
  bars?: number;
  onStateChange?: (state: ChiptunePlayerState) => void;
  onTrackEnd?: (trackIndex: number) => void;
}

export interface ChiptunePlayer {
  play: () => void;
  pause: () => void;
  toggle: () => void;
  stop: () => void;
  seek: (seconds: number) => void;
  setVolume: (volume: number) => void;
  setTrack: (index: number, autoPlay?: boolean) => void;
  next: (autoPlay?: boolean) => void;
  prev: (autoPlay?: boolean) => void;
  getState: () => ChiptunePlayerState;
  subscribe: (listener: (state: ChiptunePlayerState) => void) => () => void;
  destroy: () => void;
}

export interface RegistryMeta {
  name: string;
  type: "ui" | "block" | "style" | "lib";
  title: string;
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
}
