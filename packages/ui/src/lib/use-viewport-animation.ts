import * as React from "react";

export const DEFAULT_VIEWPORT_ROOT_MARGIN = "120px";

export interface UseViewportAnimationOptions {
  /** Whether animation is enabled (e.g. animated && !reducedMotion). Defaults to true. */
  enabled?: boolean;
  /** IntersectionObserver rootMargin so animations warm up slightly before entering view. */
  rootMargin?: string;
  /** Target frame rate cap for rAF loops. Defaults to 24. */
  targetFps?: number;
  /** Reflect active animation state as data-anim-active="true"|"false" on the observed element. */
  markAttribute?: boolean;
}

export interface UseViewportAnimationResult {
  /** True when the element intersects the viewport (or when IntersectionObserver is unavailable). */
  isVisible: boolean;
  /** True when document.hidden is false (or in SSR/non-browser environments). */
  isTabVisible: boolean;
  /** True when enabled && isVisible && isTabVisible. */
  isActive: boolean;
  /** Minimum interval in ms between rendered frames (1000 / targetFps). */
  frameIntervalMs: number;
}

export interface StartViewportRafOptions {
  /** Canvas or container element observed for viewport visibility. */
  element: Element;
  /** Whether continuous animation is enabled (e.g. animated && !reducedMotion). */
  enabled: boolean;
  /** Target frame rate cap (e.g. 24, 20, 15). Values <= 0 disable throttling. */
  targetFps?: number;
  /** IntersectionObserver rootMargin. Defaults to "120px". */
  rootMargin?: string;
  /** Elapsed time passed to the immediate initial frame paint. Defaults to 0. */
  initialTime?: number;
  /** Static offset added to elapsed seconds on animated frames (e.g. 2.4). Defaults to 0. */
  timeOffset?: number;
  /** Reflect active state as data-anim-active="true"|"false" on `element`. Defaults to true. */
  markAttribute?: boolean;
  /**
   * Frame draw callback.
   * - `elapsedSec`: continuous active elapsed seconds + `timeOffset` (or `initialTime` for initial paint).
   * - `nowMs`: high-resolution timestamp in ms.
   * - `dtSec`: elapsed seconds since the previous drawn frame (`0` on initial paint and on resume).
   */
  onFrame: (elapsedSec: number, nowMs: number, dtSec: number) => void;
}

function nowMs(): number {
  if (typeof performance !== "undefined" && typeof performance.now === "function") {
    return performance.now();
  }
  return Date.now();
}

/**
 * Returns true when the browser tab is visible (SSR/jsdom safe).
 */
export function shouldAnimateTab(): boolean {
  if (typeof document === "undefined") return true;
  return !document.hidden;
}

/**
 * Subscribes to `document.visibilitychange` and emits current tab visibility.
 */
export function observeTabVisibility(onChange: (visible: boolean) => void): () => void {
  if (typeof document === "undefined") {
    return () => {};
  }
  const handleVisibility = () => {
    onChange(!document.hidden);
  };
  document.addEventListener("visibilitychange", handleVisibility);
  return () => {
    document.removeEventListener("visibilitychange", handleVisibility);
  };
}

/**
 * Observes whether a DOM element intersects the viewport (expanded by `rootMargin`).
 * Falls back to `visible = true` in SSR, jsdom, or browsers without `IntersectionObserver`.
 */
export function observeCanvasVisibility(
  el: Element,
  onChange: (visible: boolean) => void,
  rootMargin: string = DEFAULT_VIEWPORT_ROOT_MARGIN,
): () => void {
  if (typeof IntersectionObserver === "undefined") {
    onChange(true);
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[entries.length - 1];
      if (!entry) return;
      onChange(entry.isIntersecting);
    },
    { rootMargin },
  );

  observer.observe(el);
  return () => {
    observer.disconnect();
  };
}

/**
 * Runs a smart viewport- and tab-aware `requestAnimationFrame` loop with FPS throttling.
 *
 * Guarantees:
 * 1. Always paints one crisp initial frame synchronously (`initialTime`), even when off-screen
 *    or paused, so canvases are never blank on fast scrolls or full-page screenshots.
 * 2. Stops scheduling `requestAnimationFrame` completely (0% CPU) when outside the viewport
 *    or when `document.hidden` is true.
 * 3. Throttles drawn frames to `targetFps` and preserves continuous elapsed time across pauses.
 * 4. Safe fallback in SSR / jsdom where `IntersectionObserver` is undefined.
 */
export function startViewportRafLoop({
  element,
  enabled,
  targetFps = 24,
  rootMargin = DEFAULT_VIEWPORT_ROOT_MARGIN,
  initialTime = 0,
  timeOffset = 0,
  markAttribute = true,
  onFrame,
}: StartViewportRafOptions): () => void {
  const setAttr = (active: boolean) => {
    if (!markAttribute || typeof element.setAttribute !== "function") return;
    element.setAttribute("data-anim-active", active ? "true" : "false");
  };

  // Always paint the first crisp frame synchronously so canvases are never blank.
  onFrame(initialTime, nowMs(), 0);

  if (!enabled || typeof window === "undefined") {
    setAttr(false);
    return () => {};
  }

  const minIntervalMs = targetFps > 0 ? Math.max(0, 1000 / targetFps - 0.5) : 0;

  let disposed = false;
  let rafId: number | null = null;
  let inViewport = typeof IntersectionObserver === "undefined";
  let tabVisible = shouldAnimateTab();
  let active = false;
  let accumActiveMs = 0;
  let activeSinceMs: number | null = null;
  let lastDrawMs = -Infinity;
  let prevFrameMs: number | null = null;

  const cancelRaf = () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const tick = (ts: number) => {
    if (disposed || !active) return;

    if (minIntervalMs === 0 || ts - lastDrawMs >= minIntervalMs) {
      const dtSec = prevFrameMs === null ? 0 : Math.min(0.1, Math.max(0, (ts - prevFrameMs) / 1000));
      prevFrameMs = ts;
      lastDrawMs = ts;
      const baseMs = activeSinceMs === null ? 0 : Math.max(0, ts - activeSinceMs);
      const elapsedSec = (accumActiveMs + baseMs) * 0.001 + timeOffset;
      onFrame(elapsedSec, ts, dtSec);
    }

    if (!disposed && active) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const syncState = () => {
    if (disposed) return;
    const shouldRun = inViewport && tabVisible;
    if (shouldRun === active) {
      setAttr(active);
      return;
    }

    active = shouldRun;
    setAttr(active);

    if (active) {
      activeSinceMs = nowMs();
      lastDrawMs = -Infinity;
      prevFrameMs = null;
      rafId = window.requestAnimationFrame(tick);
    } else {
      if (activeSinceMs !== null) {
        accumActiveMs += Math.max(0, nowMs() - activeSinceMs);
        activeSinceMs = null;
      }
      prevFrameMs = null;
      cancelRaf();
    }
  };

  const stopVisibility = observeCanvasVisibility(
    element,
    (visible) => {
      inViewport = visible;
      syncState();
    },
    rootMargin,
  );

  const stopTab = observeTabVisibility((visible) => {
    tabVisible = visible;
    syncState();
  });

  // In environments without IntersectionObserver (jsdom / legacy browsers), start immediately.
  syncState();

  return () => {
    disposed = true;
    active = false;
    cancelRaf();
    stopVisibility();
    stopTab();
    setAttr(false);
  };
}

/**
 * React hook that freezes canvas / timer animations whenever the element is outside the
 * viewport or the browser tab is hidden.
 *
 * Safe in SSR and jsdom (falls back to `isVisible = true` when `IntersectionObserver` is missing).
 */
export function useViewportAnimation(
  ref: React.RefObject<Element | null>,
  {
    enabled = true,
    rootMargin = DEFAULT_VIEWPORT_ROOT_MARGIN,
    targetFps = 24,
    markAttribute = true,
  }: UseViewportAnimationOptions = {},
): UseViewportAnimationResult {
  const [isVisible, setIsVisible] = React.useState<boolean>(
    () => typeof IntersectionObserver === "undefined",
  );
  const [isTabVisible, setIsTabVisible] = React.useState<boolean>(() => shouldAnimateTab());

  React.useEffect(() => {
    if (!enabled) return;
    setIsTabVisible(shouldAnimateTab());
    return observeTabVisibility(setIsTabVisible);
  }, [enabled]);

  React.useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    return observeCanvasVisibility(el, setIsVisible, rootMargin);
  }, [ref, enabled, rootMargin]);

  const isActive = enabled && isVisible && isTabVisible;

  React.useEffect(() => {
    const el = ref.current;
    if (!markAttribute || !el || typeof el.setAttribute !== "function") return;
    el.setAttribute("data-anim-active", isActive ? "true" : "false");
  }, [ref, markAttribute, isActive]);

  const frameIntervalMs = targetFps > 0 ? 1000 / targetFps : 0;

  return { isVisible, isTabVisible, isActive, frameIntervalMs };
}
