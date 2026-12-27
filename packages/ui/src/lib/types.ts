export type NibbleTheme = "8bit" | "gameboy" | "rpg" | "win98" | "neo";
export type NibbleMode = "light" | "dark";
export type NibbleSoundKind = "click" | "confirm" | "toggle" | "error" | "blip";

export const NIBBLE_THEMES: readonly NibbleTheme[] = [
  "8bit",
  "gameboy",
  "rpg",
  "win98",
  "neo",
];

export const NIBBLE_MODES: readonly NibbleMode[] = ["light", "dark"];

export interface RegistryMeta {
  name: string;
  type: "ui" | "block" | "style" | "lib";
  title: string;
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
}
