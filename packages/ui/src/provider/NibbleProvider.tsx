import * as React from "react";
import { cn } from "../lib/cn";
import { playPixelSound } from "../lib/sound";
import {
  NIBBLE_CURSORS,
  NIBBLE_DENSITIES,
  NIBBLE_MODES,
  NIBBLE_THEMES,
  type NibbleCursor,
  type NibbleDensity,
  type NibbleMode,
  type NibbleSoundKind,
  type NibbleTheme,
} from "../lib/types";

export interface NibbleProviderProps {
  defaultTheme?: NibbleTheme;
  defaultMode?: NibbleMode;
  defaultDensity?: NibbleDensity;
  defaultCursor?: NibbleCursor;
  defaultSoundEnabled?: boolean;
  defaultCrtEnabled?: boolean;
  reducedMotion?: boolean;
  theme?: NibbleTheme;
  mode?: NibbleMode;
  density?: NibbleDensity;
  cursor?: NibbleCursor;
  onThemeChange?: (theme: NibbleTheme) => void;
  onModeChange?: (mode: NibbleMode) => void;
  onDensityChange?: (density: NibbleDensity) => void;
  onCursorChange?: (cursor: NibbleCursor) => void;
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
  density: NibbleDensity;
  setDensity: (density: NibbleDensity) => void;
  cursor: NibbleCursor;
  setCursor: (cursor: NibbleCursor) => void;
  toggleMode: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  crtEnabled: boolean;
  setCrtEnabled: (enabled: boolean) => void;
  reducedMotion: boolean;
  playSound: (kind: NibbleSoundKind) => void;
}

const NibbleContext = React.createContext<NibbleContextValue | null>(null);

function isNibbleTheme(value: unknown): value is NibbleTheme {
  return typeof value === "string" && NIBBLE_THEMES.includes(value as NibbleTheme);
}

function isNibbleMode(value: unknown): value is NibbleMode {
  return typeof value === "string" && NIBBLE_MODES.includes(value as NibbleMode);
}

function isNibbleDensity(value: unknown): value is NibbleDensity {
  return typeof value === "string" && NIBBLE_DENSITIES.includes(value as NibbleDensity);
}

function isNibbleCursor(value: unknown): value is NibbleCursor {
  return typeof value === "string" && NIBBLE_CURSORS.includes(value as NibbleCursor);
}

interface StoredState {
  theme?: NibbleTheme;
  mode?: NibbleMode;
  density?: NibbleDensity;
  cursor?: NibbleCursor;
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
      density: isNibbleDensity(parsed.density) ? parsed.density : undefined,
      cursor: isNibbleCursor(parsed.cursor) ? parsed.cursor : undefined,
      soundEnabled: typeof parsed.soundEnabled === "boolean" ? parsed.soundEnabled : undefined,
      crtEnabled: typeof parsed.crtEnabled === "boolean" ? parsed.crtEnabled : undefined,
    };
  } catch {
    return {};
  }
}

function readSystemReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

export function NibbleProvider({
  defaultTheme = "8bit",
  defaultMode = "light",
  defaultDensity = "crisp",
  defaultCursor = "native",
  defaultSoundEnabled = false,
  defaultCrtEnabled = false,
  reducedMotion: controlledReducedMotion,
  theme: controlledTheme,
  mode: controlledMode,
  density: controlledDensity,
  cursor: controlledCursor,
  onThemeChange,
  onModeChange,
  onDensityChange,
  onCursorChange,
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
  const [internalDensity, setInternalDensity] = React.useState<NibbleDensity>(
    initialStored.density ?? defaultDensity,
  );
  const [internalCursor, setInternalCursor] = React.useState<NibbleCursor>(
    initialStored.cursor ?? defaultCursor,
  );
  const [soundEnabled, setSoundEnabled] = React.useState<boolean>(
    initialStored.soundEnabled ?? defaultSoundEnabled,
  );
  const [crtEnabled, setCrtEnabled] = React.useState<boolean>(
    initialStored.crtEnabled ?? defaultCrtEnabled,
  );
  const [systemReducedMotion, setSystemReducedMotion] = React.useState<boolean>(
    readSystemReducedMotion,
  );

  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSystemReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => {
      setSystemReducedMotion(event.matches);
    };
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
    mq.addListener?.(onChange);
    return () => mq.removeListener?.(onChange);
  }, []);

  const reducedMotion = controlledReducedMotion ?? systemReducedMotion;

  const theme = controlledTheme ?? internalTheme;
  const mode = controlledMode ?? internalMode;
  const density = controlledDensity ?? internalDensity;
  const cursor = controlledCursor ?? internalCursor;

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

  const setDensity = React.useCallback(
    (next: NibbleDensity) => {
      if (controlledDensity === undefined) {
        setInternalDensity(next);
      }
      onDensityChange?.(next);
    },
    [controlledDensity, onDensityChange],
  );

  const setCursor = React.useCallback(
    (next: NibbleCursor) => {
      if (controlledCursor === undefined) {
        setInternalCursor(next);
      }
      onCursorChange?.(next);
    },
    [controlledCursor, onCursorChange],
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
      const payload: StoredState = { theme, mode, density, cursor, soundEnabled, crtEnabled };
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or private browsing errors.
    }
  }, [storageKey, theme, mode, density, cursor, soundEnabled, crtEnabled]);

  const hasMountedRef = React.useRef(false);
  const prevPaletteRef = React.useRef<{ theme: NibbleTheme; mode: NibbleMode }>({ theme, mode });

  React.useEffect(() => {
    if (target !== "root" || typeof document === "undefined") return;
    const html = document.documentElement;
    const paletteChanged =
      hasMountedRef.current &&
      (prevPaletteRef.current.theme !== theme || prevPaletteRef.current.mode !== mode);
    let raf1 = 0;
    let raf2 = 0;
    if (paletteChanged) {
      html.setAttribute("data-nibble-switching", "true");
    }
    html.setAttribute("data-nibble-theme", theme);
    html.setAttribute("data-nibble-mode", mode);
    html.setAttribute("data-nibble-density", density);
    html.setAttribute("data-nibble-cursor", cursor);
    html.setAttribute("data-nibble-crt", crtEnabled ? "true" : "false");
    html.setAttribute("data-nibble-reduced-motion", reducedMotion ? "true" : "false");
    html.style.colorScheme = mode;
    hasMountedRef.current = true;
    prevPaletteRef.current = { theme, mode };
    if (paletteChanged && typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          html.removeAttribute("data-nibble-switching");
        });
      });
    } else if (paletteChanged) {
      html.removeAttribute("data-nibble-switching");
    }
    return () => {
      if (raf1 && typeof window !== "undefined") window.cancelAnimationFrame(raf1);
      if (raf2 && typeof window !== "undefined") window.cancelAnimationFrame(raf2);
    };
  }, [target, theme, mode, density, cursor, crtEnabled, reducedMotion]);

  const value = React.useMemo<NibbleContextValue>(
    () => ({
      theme,
      setTheme,
      mode,
      setMode,
      density,
      setDensity,
      cursor,
      setCursor,
      toggleMode,
      soundEnabled,
      setSoundEnabled,
      crtEnabled,
      setCrtEnabled,
      reducedMotion,
      playSound,
    }),
    [theme, setTheme, mode, setMode, density, setDensity, cursor, setCursor, toggleMode, soundEnabled, crtEnabled, reducedMotion, playSound],
  );

  if (target === "self") {
    return (
      <NibbleContext.Provider value={value}>
        <div
          data-nibble-theme={theme}
          data-nibble-mode={mode}
          data-nibble-density={density}
          data-nibble-cursor={cursor}
          data-nibble-crt={crtEnabled ? "true" : "false"}
          data-nibble-reduced-motion={reducedMotion ? "true" : "false"}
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
  density: "crisp",
  setDensity: () => {},
  cursor: "native",
  setCursor: () => {},
  toggleMode: () => {},
  soundEnabled: false,
  setSoundEnabled: () => {},
  crtEnabled: false,
  setCrtEnabled: () => {},
  reducedMotion: false,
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
