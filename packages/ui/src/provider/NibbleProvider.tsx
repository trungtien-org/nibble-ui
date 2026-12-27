import * as React from "react";
import { cn } from "../lib/cn";
import { playPixelSound } from "../lib/sound";
import {
  NIBBLE_MODES,
  NIBBLE_THEMES,
  type NibbleMode,
  type NibbleSoundKind,
  type NibbleTheme,
} from "../lib/types";

export interface NibbleProviderProps {
  defaultTheme?: NibbleTheme;
  defaultMode?: NibbleMode;
  defaultSoundEnabled?: boolean;
  defaultCrtEnabled?: boolean;
  theme?: NibbleTheme;
  mode?: NibbleMode;
  onThemeChange?: (theme: NibbleTheme) => void;
  onModeChange?: (mode: NibbleMode) => void;
  target?: "root" | "self";
  storageKey?: string;
  className?: string;
  children: React.ReactNode;
}

export interface NibbleContextValue {
  theme: NibbleTheme;
  setTheme: (theme: NibbleTheme) => void;
  mode: NibbleMode;
  setMode: (mode: NibbleMode) => void;
  toggleMode: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  crtEnabled: boolean;
  setCrtEnabled: (enabled: boolean) => void;
  playSound: (kind: NibbleSoundKind) => void;
}

const NibbleContext = React.createContext<NibbleContextValue | null>(null);

function isNibbleTheme(value: unknown): value is NibbleTheme {
  return typeof value === "string" && NIBBLE_THEMES.includes(value as NibbleTheme);
}

function isNibbleMode(value: unknown): value is NibbleMode {
  return typeof value === "string" && NIBBLE_MODES.includes(value as NibbleMode);
}

interface StoredState {
  theme?: NibbleTheme;
  mode?: NibbleMode;
  soundEnabled?: boolean;
  crtEnabled?: boolean;
}

function readStoredState(storageKey?: string): StoredState {
  if (!storageKey || typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return {
      theme: isNibbleTheme(parsed.theme) ? parsed.theme : undefined,
      mode: isNibbleMode(parsed.mode) ? parsed.mode : undefined,
      soundEnabled: typeof parsed.soundEnabled === "boolean" ? parsed.soundEnabled : undefined,
      crtEnabled: typeof parsed.crtEnabled === "boolean" ? parsed.crtEnabled : undefined,
    };
  } catch {
    return {};
  }
}

export function NibbleProvider({
  defaultTheme = "8bit",
  defaultMode = "light",
  defaultSoundEnabled = false,
  defaultCrtEnabled = false,
  theme: controlledTheme,
  mode: controlledMode,
  onThemeChange,
  onModeChange,
  target = "root",
  storageKey,
  className,
  children,
}: NibbleProviderProps) {
  const initialStored = React.useMemo(() => readStoredState(storageKey), [storageKey]);

  const [internalTheme, setInternalTheme] = React.useState<NibbleTheme>(
    initialStored.theme ?? defaultTheme,
  );
  const [internalMode, setInternalMode] = React.useState<NibbleMode>(
    initialStored.mode ?? defaultMode,
  );
  const [soundEnabled, setSoundEnabled] = React.useState<boolean>(
    initialStored.soundEnabled ?? defaultSoundEnabled,
  );
  const [crtEnabled, setCrtEnabled] = React.useState<boolean>(
    initialStored.crtEnabled ?? defaultCrtEnabled,
  );

  const theme = controlledTheme ?? internalTheme;
  const mode = controlledMode ?? internalMode;

  const setTheme = React.useCallback(
    (next: NibbleTheme) => {
      if (controlledTheme === undefined) {
        setInternalTheme(next);
      }
      onThemeChange?.(next);
    },
    [controlledTheme, onThemeChange],
  );

  const setMode = React.useCallback(
    (next: NibbleMode) => {
      if (controlledMode === undefined) {
        setInternalMode(next);
      }
      onModeChange?.(next);
    },
    [controlledMode, onModeChange],
  );

  const toggleMode = React.useCallback(() => {
    setMode(mode === "light" ? "dark" : "light");
  }, [mode, setMode]);

  const playSound = React.useCallback(
    (kind: NibbleSoundKind) => {
      if (!soundEnabled) return;
      playPixelSound(kind);
    },
    [soundEnabled],
  );

  React.useEffect(() => {
    if (!storageKey || typeof window === "undefined") return;
    try {
      const payload: StoredState = { theme, mode, soundEnabled, crtEnabled };
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or private browsing errors.
    }
  }, [storageKey, theme, mode, soundEnabled, crtEnabled]);

  React.useEffect(() => {
    if (target !== "root" || typeof document === "undefined") return;
    const html = document.documentElement;
    html.setAttribute("data-nibble-theme", theme);
    html.setAttribute("data-nibble-mode", mode);
    html.setAttribute("data-nibble-crt", crtEnabled ? "true" : "false");
  }, [target, theme, mode, crtEnabled]);

  const value = React.useMemo<NibbleContextValue>(
    () => ({
      theme,
      setTheme,
      mode,
      setMode,
      toggleMode,
      soundEnabled,
      setSoundEnabled,
      crtEnabled,
      setCrtEnabled,
      playSound,
    }),
    [theme, setTheme, mode, setMode, toggleMode, soundEnabled, crtEnabled, playSound],
  );

  if (target === "self") {
    return (
      <NibbleContext.Provider value={value}>
        <div
          data-nibble-theme={theme}
          data-nibble-mode={mode}
          data-nibble-crt={crtEnabled ? "true" : "false"}
          className={cn("nb-root", className)}
        >
          {children}
        </div>
      </NibbleContext.Provider>
    );
  }

  return <NibbleContext.Provider value={value}>{children}</NibbleContext.Provider>;
}

const FALLBACK_CONTEXT: NibbleContextValue = {
  theme: "8bit",
  setTheme: () => {},
  mode: "light",
  setMode: () => {},
  toggleMode: () => {},
  soundEnabled: false,
  setSoundEnabled: () => {},
  crtEnabled: false,
  setCrtEnabled: () => {},
  playSound: () => {},
};

/**
 * Access the nearest NibbleProvider context.
 * Returns a safe read-only fallback if used outside a provider.
 */
export function useNibble(): NibbleContextValue {
  return React.useContext(NibbleContext) ?? FALLBACK_CONTEXT;
}

/**
 * Returns the pixel sound trigger bound to the nearest NibbleProvider's soundEnabled state.
 */
export function usePixelSound(): {
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  playSound: (kind: NibbleSoundKind) => void;
} {
  const { soundEnabled, setSoundEnabled, playSound } = useNibble();
  return React.useMemo(
    () => ({ soundEnabled, setSoundEnabled, playSound }),
    [soundEnabled, setSoundEnabled, playSound],
  );
}
